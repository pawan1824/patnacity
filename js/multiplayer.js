(() => {
  "use strict";

  const config = window.PATNACITY_SUPABASE_CONFIG;
  const maxRoomLimit = 8;
  const passengerLimit = 4;
  const bikePassengerLimit = 1;
  const maxChatMessages = 40;
  const maxChatLength = 280;
  const roomAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const colors = ["#ff846c", "#78e2ff", "#ffda58", "#6bf3ac", "#e3a1ff", "#ff99cd", "#aebcff", "#ffb560"];
  const roomFromHash = decodeURIComponent(location.hash.slice(1)).toUpperCase();
  const validRoomFromHash = /^[A-HJ-NP-Z2-9]{8}$/.test(roomFromHash) ? roomFromHash : "";
  const playerId = window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const playerName = localStorage.getItem("patnacity-player-name") || "Player";
  const peers = new Map();
  const members = new Set();
  const visuals = new Map();
  const voiceEnabledMembers = new Set();
  const voiceConnections = new Map();
  const chatMessages = [];
  const memberNames = new Map();
  let supabase;
  let channel;
  let roomCode = "";
  let roomLimit = maxRoomLimit;
  let isRoomOwner = false;
  let roomJoinedAt = 0;
  let roomStarted = false;
  let roomStartedAt = 0;
  let ridingWith = "";
  let trackedFriendId = "";
  let localVoiceStream = null;
  let voiceEnabled = false;
  let voiceRequestPending = false;
  let chatDraft = "";
  let chatSending = false;
  let unreadMessages = 0;
  let statusText = "Create a room or enter an invite code.";
  let statusColor = "#cfe0f5";
  let lastVehicleType;
  let connectionGeneration = 0;
  let frameId = 0;
  let sendTimer = 0;
  let localState = null;
  let onFootTarget = null;
  const oldPedTarget = BB.Crowd?.pedTarget;

  const panel = document.createElement("details");
  panel.id = "friends";
  panel.style.cssText = "position:fixed;z-index:10000;right:12px;top:12%;width:min(360px,92vw);max-height:82vh;overflow:auto;background:#102137f2;color:#fff;border:1px solid #4f87c7;border-radius:14px;padding:12px;font:14px/1.45 system-ui;box-shadow:0 12px 40px #0009;user-select:text";
  panel.innerHTML = '<summary style="cursor:pointer;font-weight:800;font-size:16px">👥 Play with friends</summary><div class="fr-content"></div>';
  document.body.append(panel);
  const content = panel.querySelector(".fr-content");

  const style = document.createElement("style");
  style.textContent = `
    #friends summary { padding: 3px 2px 8px; }
    #friends .fr-content { display:grid; gap:9px; }
    #friends h3 { margin:4px 0 0; color:#ffd28b; font-size:12px; letter-spacing:.07em; text-transform:uppercase; }
    #friends p { margin:0; color:${statusColor}; }
    #friends .fr-row { display:flex; align-items:center; gap:8px; }
    #friends .fr-row > * { flex:1; min-width:0; }
    #friends button,#friends input,#friends select { box-sizing:border-box; min-height:40px; padding:8px 10px; border:0; border-radius:9px; font:600 14px system-ui; }
    #friends button { background:#29496f; color:#fff; cursor:pointer; }
    #friends button.fr-primary { background:linear-gradient(110deg,#ffb700,#f58a17); color:#271900; font-weight:800; }
    #friends button:disabled { opacity:.48; cursor:not-allowed; }
    #friends input,#friends select { width:100%; background:#081522; color:#fff; border:1px solid #385777; }
    #friends input { text-transform:uppercase; }
    #friends .fr-code { font:800 20px/1.2 ui-monospace,monospace; letter-spacing:.14em; color:#ffe08a; text-align:center; }
    #friends .fr-note { color:#9fb6d4; font-size:12px; }
    #friends .fr-player { display:flex; gap:8px; align-items:center; }
    #friends .fr-dot { width:11px;height:11px;border-radius:50%;flex:none; }
    #friends .fr-player span { flex:1; }
    #friends .fr-player button { min-height:32px;padding:5px 8px;font-size:12px; }
    #friends .fr-location { display:block;color:#9fb6d4;font-size:11px;font-weight:500; }
    #friends .fr-chat { display:grid;gap:6px;max-height:180px;overflow:auto;padding:8px;background:#081522;border:1px solid #29496f;border-radius:9px; }
    #friends .fr-chat-message { overflow-wrap:anywhere;color:#eaf2ff; }
    #friends .fr-chat-message b { color:#ffd28b; }
    #friends .fr-chat-empty { color:#9fb6d4;font-size:12px; }
    #friends .fr-chat-input { text-transform:none!important; }
    #friends .fr-voice-note { color:#9fb6d4;font-size:12px; }
    #patnacity-friends-toggle { position:fixed;z-index:9998;left:50%;bottom:12px;transform:translateX(-50%);min-height:44px;padding:0 18px;border:0;border-radius:24px;background:#e8541e;color:#fff;font:800 14px system-ui;cursor:pointer;display:none; }
    #qs.pc-menu > #qs-friends { display:none!important; }
  `;
  document.head.append(style);

  function element(tag, className, text, parent = content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  function button(parent, text, action, primary = false) {
    const node = element("button", primary ? "fr-primary" : "", text, parent);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function setStatus(text, color = "#cfe0f5") {
    statusText = text;
    statusColor = color;
    renderPanel();
  }

  function inviteUrl(code = roomCode) {
    return `${location.origin}${location.pathname}${location.search}#${code}`;
  }

  function setInviteHash(code) {
    const next = new URL(location.href);
    next.hash = code || "";
    history.replaceState(null, "", next);
  }

  function createRoomCode() {
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, value => roomAlphabet[value % roomAlphabet.length]).join("");
  }

  function cleanCode(value) {
    return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  }

  function currentVehicleType() {
    const player = BB.player;
    if (!player?.veh) return null;
    return typeof player.veh.type === "string" ? player.veh.type : "car";
  }

  function currentLocalState() {
    const player = BB.player;
    if (!player) return null;
    const vehicle = player.veh;
    return {
      id: playerId,
      name: playerName.slice(0, 20),
      x: Number(vehicle ? vehicle.x : player.x),
      y: Number(vehicle ? vehicle.y : player.y),
      h: Number(vehicle ? vehicle.h || 0 : player.h || 0),
      heading: Number(vehicle ? vehicle.angle || 0 : player.heading || 0),
      vehicleType: ridingWith ? null : currentVehicleType(),
      rideWith: ridingWith || null,
      updatedAt: Date.now()
    };
  }

  function worldY(state) {
    return Number.isFinite(state?.z) ? state.z : state?.y;
  }

  function worldPosition(state) {
    const y = worldY(state);
    return state && Number.isFinite(state.x) && Number.isFinite(y) ? { x: state.x, y } : null;
  }

  function distanceLabel(distance) {
    return distance >= 1000 ? `${(distance / 1000).toFixed(1)} km` : `${Math.round(distance)} m`;
  }

  function friendName(id, index) {
    const name = memberNames.get(id) || peers.get(id)?.name;
    return name && name !== playerName ? name : `Friend ${index}`;
  }

  function friendDistance(id) {
    const friend = peers.get(id);
    const position = worldPosition(friend);
    const player = BB.player;
    if (!position || !player) return null;
    const updatedAt = Number(friend.updatedAt);
    if (!Number.isFinite(updatedAt) || Date.now() - updatedAt > 5000) return null;
    return Math.hypot(player.x - position.x, player.y - position.y) / (BB.U || 1);
  }

  function friendBearing(id) {
    const position = worldPosition(peers.get(id));
    const player = BB.player;
    if (!position || !player) return "";
    const dx = position.x - player.x;
    const dy = position.y - player.y;
    const directions = ["E", "NE", "N", "NW", "W", "SW", "S", "SE"];
    const index = Math.round(Math.atan2(-dy, dx) / (Math.PI / 4) + 8) % 8;
    return directions[index];
  }

  function friendLocationLabel(id) {
    const distance = friendDistance(id);
    return distance === null ? "Location syncing…" : `${distanceLabel(distance)} ${friendBearing(id)}`;
  }

  function updateFriendLocations() {
    if (!panel.open) return;
    for (const label of content.querySelectorAll("[data-friend-location]")) {
      const id = label.dataset.friendLocation;
      label.textContent = friendLocationLabel(id);
      const locate = content.querySelector(`[data-friend-locate="${id}"]`);
      if (locate) locate.disabled = friendDistance(id) === null;
    }
  }

  function locateFriend(id) {
    const position = worldPosition(peers.get(id));
    const map = BB.bigMap;
    if (friendDistance(id) === null || !position || !map?.view || !map.update) {
      setStatus(map?.view ? "Waiting for this friend’s live location…" : "The big map is not available yet.", "#ffb888");
      return;
    }
    trackedFriendId = id;
    BB.mode = "map";
    map.update(0, () => false);
    map.view.cx = position.x;
    map.view.cy = position.y;
    panel.open = false;
  }

  function drawFriendMapMarkers(context, width, height) {
    if (!channel || BB.mode !== "map" || !BB.bigMap?.screenOf || members.size < 2) return;
    const ids = [...members].filter(id => id !== playerId).sort();
    const centerX = width / 2;
    const centerY = height / 2;
    context.save();
    context.font = "bold 13px system-ui";
    context.textAlign = "left";
    context.textBaseline = "middle";
    ids.forEach((id, index) => {
      const state = peers.get(id);
      const position = worldPosition(state);
      const distance = friendDistance(id);
      if (!position || distance === null) return;
      const [x, y] = BB.bigMap.screenOf(position.x, position.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const color = colors[(index + 1) % colors.length];
      const status = state.rideWith ? "passenger" : state.vehicleType ? vehicleLabel(state.vehicleType) : "on foot";
      const label = `${friendName(id, index + 1)} · ${distanceLabel(distance)} ${friendBearing(id)} · ${status}`;
      let markerX = x;
      let markerY = y;
      if (x < 20 || x > width - 20 || y < 70 || y > height - 24) {
        const dx = x - centerX;
        const dy = y - centerY;
        const left = 26;
        const right = width - 64;
        const top = 76;
        const bottom = height - 36;
        const scale = Math.min(
          dx > 0 ? (right - centerX) / dx : dx < 0 ? (left - centerX) / dx : Infinity,
          dy > 0 ? (bottom - centerY) / dy : dy < 0 ? (top - centerY) / dy : Infinity
        );
        markerX = centerX + dx * scale;
        markerY = centerY + dy * scale;
        context.save();
        context.translate(markerX, markerY);
        context.rotate(Math.atan2(dy, dx));
        context.fillStyle = color;
        context.strokeStyle = "#fff";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(11, 0);
        context.lineTo(-7, -7);
        context.lineTo(-4, 0);
        context.lineTo(-7, 7);
        context.closePath();
        context.fill();
        context.stroke();
        context.restore();
      } else {
        context.fillStyle = color;
        context.strokeStyle = "#fff";
        context.lineWidth = 3;
        context.beginPath();
        context.arc(markerX, markerY, 9, 0, Math.PI * 2);
        context.fill();
        context.stroke();
      }
      const textWidth = context.measureText(label).width;
      const pillWidth = Math.min(width - 20, textWidth + 14);
      const pillX = BB.clamp(markerX + (markerX < centerX ? 14 : -pillWidth - 14), 10, width - pillWidth - 10);
      const pillY = BB.clamp(markerY - 12, 74, height - 28);
      context.fillStyle = "#102137ee";
      context.fillRect(pillX, pillY, pillWidth, 24);
      context.fillStyle = color;
      context.fillText(label, pillX + 7, pillY + 12, pillWidth - 14);
    });
    if (trackedFriendId && BB.mode === "map") {
      const index = ids.indexOf(trackedFriendId);
      if (index >= 0) {
        const label = `Tracking ${friendName(trackedFriendId, index + 1)} · press M or Esc to return`;
        context.fillStyle = "#102137ee";
        context.fillRect(10, 46, Math.min(width - 20, context.measureText(label).width + 20), 28);
        context.fillStyle = "#ffe08a";
        context.fillText(label, 20, 60, width - 40);
      }
    }
    context.restore();
  }

  function installFriendMapLayer() {
    const map = BB.bigMap;
    if (!map?.draw || map.draw.friendMapLayer) return;
    const draw = map.draw;
    const friendLayer = function(context, width, height) {
      draw.call(this, context, width, height);
      drawFriendMapMarkers(context, width, height);
    };
    friendLayer.friendMapLayer = true;
    map.draw = friendLayer;
  }

  function getSupabase() {
    if (supabase) return Promise.resolve(supabase);
    if (!config?.url || !config?.publishableKey) {
      return Promise.reject(new Error("Supabase URL or publishable key is not configured."));
    }
    return import("https://esm.sh/@supabase/supabase-js@2")
      .then(module => {
        supabase = module.createClient(config.url, config.publishableKey, {
          realtime: { params: { eventsPerSecond: 15 } }
        });
        return supabase;
      });
  }

  function validRoomLimit(value) {
    return Number.isInteger(value) && value >= 1 && value <= maxRoomLimit;
  }

  function trackPresence() {
    return channel.track({
      id: playerId,
      name: playerName.slice(0, 20),
      roomLimit,
      isRoomOwner,
      joinedAt: roomJoinedAt,
      roomStarted,
      roomStartedAt,
      voiceEnabled
    }).then(result => {
      if (result !== "ok") throw new Error(`Could not update room presence (${result}).`);
    });
  }

  function startRoomGame() {
    if (!channel || !roomCode) {
      setStatus("Create or join a room before starting.", "#ffb888");
      return;
    }
    if (!isRoomOwner) {
      setStatus("Waiting for the room host to start the game.", "#cfe0f5");
      return;
    }
    roomStarted = true;
    roomStartedAt = Date.now();
    trackPresence().catch(error => console.warn("[PatnaCity multiplayer] Could not share room start:", error));
    channel.send({
      type: "broadcast",
      event: "room-start",
      payload: { startedAt: roomStartedAt, place: window.BB_QS?.place || "golghar" }
    }).catch(error => console.warn("[PatnaCity multiplayer] Could not send room start:", error));
    enterStartedGame(window.BB_QS?.place || "golghar");
  }

  function enterStartedGame(place) {
    roomStarted = true;
    setStatus("Starting game…", "#8ff0bb");
    panel.open = false;
    const quickstart = window.BB_QS;
    if (quickstart) {
      if (!quickstart.want) quickstart.want = { place: typeof place === "string" ? place : quickstart.place };
      if (typeof quickstart.reveal === "function" && quickstart.cover === false) quickstart.reveal();
    } else {
      if (window.BB) window.BB.mode = "play";
    }
  }

  function broadcastRoomEvent(event, payload) {
    if (!channel) return Promise.reject(new Error("You are not connected to a room."));
    return channel.send({ type: "broadcast", event, payload }).then(result => {
      if (result !== "ok") throw new Error(`Could not send ${event} (${result}).`);
    });
  }

  function updateFriendsToggle() {
    toggle.textContent = unreadMessages ? `👥 Friends · ${unreadMessages} new` : "👥 Friends & Chat";
  }

  function closeVoicePeer(peerId) {
    const connection = voiceConnections.get(peerId);
    if (!connection) return;
    voiceConnections.delete(peerId);
    connection.pc.close();
    if (connection.audio) {
      connection.audio.pause();
      connection.audio.srcObject = null;
      connection.audio.remove();
    }
  }

  function closeVoiceConnections() {
    for (const peerId of [...voiceConnections.keys()]) closeVoicePeer(peerId);
  }

  function sendVoiceSignal(peerId, signal) {
    return broadcastRoomEvent("voice-signal", {
      from: playerId,
      to: peerId,
      ...signal
    });
  }

  async function createVoiceOffer(peerId, connection) {
    if (playerId > peerId || connection.offerStarted || connection.pc.signalingState !== "stable") return;
    connection.offerStarted = true;
    try {
      const offer = await connection.pc.createOffer();
      await connection.pc.setLocalDescription(offer);
      await sendVoiceSignal(peerId, { description: connection.pc.localDescription.toJSON() });
    } catch (error) {
      connection.offerStarted = false;
      throw error;
    }
  }

  function startVoicePeer(peerId) {
    if (!voiceEnabled || !localVoiceStream || !voiceEnabledMembers.has(peerId) || voiceConnections.has(peerId)) return;
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });
    const connection = { pc, audio: null, pendingCandidates: [], offerStarted: false };
    voiceConnections.set(peerId, connection);
    localVoiceStream.getAudioTracks().forEach(track => pc.addTrack(track, localVoiceStream));
    pc.onicecandidate = event => {
      if (!event.candidate) return;
      sendVoiceSignal(peerId, { candidate: event.candidate.toJSON() }).catch(error =>
        console.warn("[PatnaCity multiplayer] Could not send voice candidate:", error));
    };
    pc.ontrack = event => {
      if (!event.streams[0]) return;
      if (!connection.audio) {
        connection.audio = document.createElement("audio");
        connection.audio.autoplay = true;
        connection.audio.playsInline = true;
        connection.audio.style.display = "none";
        document.body.append(connection.audio);
      }
      connection.audio.srcObject = event.streams[0];
      connection.audio.play().catch(error =>
        console.warn("[PatnaCity multiplayer] Could not play friend audio:", error));
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed") {
        closeVoicePeer(peerId);
        setStatus("Voice connection failed. Check both players’ network connections.", "#ff9b87");
      }
    };
    if (playerId < peerId) {
      createVoiceOffer(peerId, connection).catch(error => {
        console.error("[PatnaCity multiplayer] Could not start voice connection:", error);
        setStatus("Could not start voice chat. Try turning voice off and on again.", "#ff9b87");
      });
    }
  }

  function syncVoiceConnections() {
    if (!voiceEnabled || !localVoiceStream) {
      closeVoiceConnections();
      return;
    }
    for (const peerId of [...voiceConnections.keys()]) {
      if (!members.has(peerId) || !voiceEnabledMembers.has(peerId)) closeVoicePeer(peerId);
    }
    for (const peerId of members) {
      if (peerId !== playerId) startVoicePeer(peerId);
    }
  }

  async function receiveVoiceSignal(payload) {
    if (!payload || payload.to !== playerId || payload.from === playerId ||
        !members.has(payload.from) || !voiceEnabled || !localVoiceStream) return;
    if (!voiceEnabledMembers.has(payload.from)) return;
    let connection = voiceConnections.get(payload.from);
    if (!connection) {
      startVoicePeer(payload.from);
      connection = voiceConnections.get(payload.from);
    }
    if (!connection) return;
    const { pc } = connection;
    if (payload.description?.type === "offer") {
      if (payload.from > playerId) return;
      await pc.setRemoteDescription(payload.description);
      for (const candidate of connection.pendingCandidates.splice(0)) await pc.addIceCandidate(candidate);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await sendVoiceSignal(payload.from, { description: pc.localDescription.toJSON() });
    } else if (payload.description?.type === "answer") {
      if (payload.from < playerId) return;
      await pc.setRemoteDescription(payload.description);
      for (const candidate of connection.pendingCandidates.splice(0)) await pc.addIceCandidate(candidate);
    } else if (payload.candidate) {
      if (pc.remoteDescription) await pc.addIceCandidate(payload.candidate);
      else connection.pendingCandidates.push(payload.candidate);
    }
  }

  async function toggleVoice() {
    if (voiceRequestPending) return;
    if (!channel || !roomCode) {
      setStatus("Join a room before turning on voice chat.", "#ffb888");
      return;
    }
    const attempt = connectionGeneration;
    if (voiceEnabled) {
      voiceRequestPending = true;
      voiceEnabled = false;
      closeVoiceConnections();
      localVoiceStream?.getTracks().forEach(track => track.stop());
      localVoiceStream = null;
      try {
        await trackPresence();
        await broadcastRoomEvent("voice-state", { id: playerId, enabled: false });
        if (attempt === connectionGeneration) setStatus("Microphone muted.", "#cfe0f5");
      } catch (error) {
        console.error("[PatnaCity multiplayer] Could not update voice status:", error);
        if (attempt === connectionGeneration) {
          setStatus("Microphone is off, but room status could not sync. Rejoin the room.", "#ff9b87");
        }
      } finally {
        if (attempt === connectionGeneration) {
          voiceRequestPending = false;
          renderPanel();
        }
      }
      return;
    }
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) {
      setStatus("Voice chat needs HTTPS, microphone permission, and a WebRTC-capable browser.", "#ff9b87");
      return;
    }
    voiceRequestPending = true;
    let requestedStream = null;
    try {
      requestedStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: false
      });
      if (attempt !== connectionGeneration || !channel) {
        requestedStream.getTracks().forEach(track => track.stop());
        return;
      }
      localVoiceStream = requestedStream;
      voiceEnabled = true;
      await trackPresence();
      await broadcastRoomEvent("voice-state", { id: playerId, enabled: true });
      syncVoiceConnections();
      setStatus("Microphone on. Your friend can turn on voice chat too.", "#8ff0bb");
    } catch (error) {
      if (attempt !== connectionGeneration) {
        requestedStream?.getTracks().forEach(track => track.stop());
        return;
      }
      voiceEnabled = false;
      requestedStream?.getTracks().forEach(track => track.stop());
      localVoiceStream = null;
      closeVoiceConnections();
      console.error("[PatnaCity multiplayer] Could not enable voice chat:", error);
      if (channel) {
        try {
          await trackPresence();
        } catch (rollbackError) {
          console.error("[PatnaCity multiplayer] Could not reset voice presence:", rollbackError);
        }
      }
      setStatus(error.message || "Could not access the microphone.", "#ff9b87");
    } finally {
      if (attempt === connectionGeneration) {
        voiceRequestPending = false;
        renderPanel();
      }
    }
  }

  function addChatMessage(id, text, timestamp = Date.now()) {
    const name = memberNames.get(id) || (id === playerId ? playerName : "Friend");
    chatMessages.push({ id, name, text: text.slice(0, maxChatLength), timestamp });
    if (chatMessages.length > maxChatMessages) chatMessages.shift();
  }

  function receiveChat(payload) {
    if (!payload || payload.id === playerId || !members.has(payload.id) ||
        typeof payload.text !== "string" || !payload.text.trim()) return;
    const timestamp = Number(payload.timestamp);
    addChatMessage(
      payload.id,
      payload.text.trim(),
      Number.isFinite(timestamp) && Math.abs(timestamp) <= 8.64e15 ? timestamp : Date.now()
    );
    if (!panel.open) unreadMessages++;
    renderPanel();
    updateFriendsToggle();
  }

  function sendChat() {
    const text = chatDraft.trim().slice(0, maxChatLength);
    if (!channel || !text || chatSending) return;
    const attempt = connectionGeneration;
    const timestamp = Date.now();
    chatSending = true;
    chatDraft = "";
    renderPanel();
    const input = content.querySelector("#friends-chat-input");
    input?.focus();
    broadcastRoomEvent("chat-message", { id: playerId, text, timestamp }).then(() => {
      if (attempt !== connectionGeneration) return;
      addChatMessage(playerId, text, timestamp);
      renderPanel();
    }).catch(error => {
      console.error("[PatnaCity multiplayer] Could not send chat message:", error);
      if (attempt === connectionGeneration) {
        if (!chatDraft) chatDraft = text;
        setStatus("Chat message could not be sent. Check the room connection.", "#ff9b87");
      }
    }).finally(() => {
      if (attempt === connectionGeneration) {
        chatSending = false;
        renderPanel();
      }
    });
  }

  function isWithinRoomCapacity(presence, ids) {
    if (ids.length <= roomLimit) return true;
    const occupants = ids.map(id => {
      const entries = presence[id] || [];
      const joinedAt = entries.reduce((earliest, entry) =>
        Number.isFinite(entry.joinedAt) ? Math.min(earliest, entry.joinedAt) : earliest, Infinity);
      return {
        id,
        owner: entries.some(entry => entry.isRoomOwner === true),
        joinedAt: Number.isFinite(joinedAt) ? joinedAt : 0
      };
    });
    occupants.sort((a, b) =>
      Number(b.owner) - Number(a.owner) ||
      a.joinedAt - b.joinedAt ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    return occupants.slice(0, roomLimit).some(occupant => occupant.id === playerId);
  }

  function syncRoster() {
    if (!channel) return;
    const presence = channel.presenceState();
    const ids = Object.keys(presence).sort();
    const presenceMembers = Object.values(presence).flat();
    const roomConfig = presenceMembers.find(member => member.isRoomOwner && validRoomLimit(member.roomLimit)) ||
      presenceMembers.find(member => validRoomLimit(member.roomLimit));
    if (roomConfig && roomConfig.roomLimit !== roomLimit) {
      roomLimit = roomConfig.roomLimit;
      trackPresence().catch(error => console.warn("[PatnaCity multiplayer] Could not sync room capacity:", error));
    }
    if (!ids.includes(playerId)) {
      statusText = "Connecting to room…";
      statusColor = "#cfe0f5";
      renderPanel();
      return;
    }
    const hostConfig = presenceMembers.find(member => member.isRoomOwner && member.roomStarted);
    if (hostConfig?.roomStarted && !roomStarted) {
      enterStartedGame(window.BB_QS?.place || "golghar");
    }
    if (!isWithinRoomCapacity(presence, ids)) {
      const fullRoomLimit = roomLimit;
      leaveRoom().then(
        () => setStatus(`Room is full. Limit: ${fullRoomLimit} ${fullRoomLimit === 1 ? "player" : "players"}.`, "#ff9b87"),
        error => {
          console.warn("[PatnaCity multiplayer] Could not leave a full room:", error);
          setStatus("Room is full, but disconnecting failed. Reload the game.", "#ff9b87");
        }
      );
      return;
    }

    members.clear();
    ids.forEach(id => members.add(id));
    memberNames.clear();
    voiceEnabledMembers.clear();
    presenceMembers.forEach(member => {
      if (typeof member.id === "string" && members.has(member.id)) {
        if (typeof member.name === "string") memberNames.set(member.id, member.name.slice(0, 20));
        if (member.voiceEnabled === true) voiceEnabledMembers.add(member.id);
      }
    });
    for (const id of peers.keys()) {
      if (!members.has(id)) peers.delete(id);
    }
    if (trackedFriendId && !members.has(trackedFriendId)) trackedFriendId = "";
    if (ridingWith && !members.has(ridingWith)) exitRide();
    syncVoiceConnections();
    statusText = `Connected · ${ids.length} joined · max ${roomLimit}`;
    statusColor = "#8ff0bb";
    renderPanel();
  }

  function validateState(payload) {
    return payload && typeof payload.id === "string" &&
      Number.isFinite(payload.x) && Number.isFinite(payload.y) &&
      Number.isFinite(payload.heading) && Number.isFinite(payload.h);
  }

  function receiveState(payload) {
    if (!validateState(payload) || payload.id === playerId || !members.has(payload.id)) return;
    const old = peers.get(payload.id);
    const next = {
      ...payload,
      vehicleType: typeof payload.vehicleType === "string" ? payload.vehicleType.slice(0, 20) : null,
      rideWith: typeof payload.rideWith === "string" ? payload.rideWith.slice(0, 80) : null,
      tx: payload.x,
      ty: payload.h,
      tz: payload.y,
      ta: -payload.heading,
      x: old?.x ?? payload.x,
      y: old?.y ?? payload.h,
      z: old?.z ?? payload.y,
      a: old?.a ?? -payload.heading
    };
    peers.set(payload.id, next);
    updateFriendLocations();
    if (!old || old.vehicleType !== next.vehicleType || old.rideWith !== next.rideWith) renderPanel();
  }

  async function leaveRoom() {
    connectionGeneration++;
    ridingWith = "";
    onFootTarget = null;
    localState = null;
    roomCode = "";
    trackedFriendId = "";
    members.clear();
    voiceEnabledMembers.clear();
    memberNames.clear();
    chatMessages.length = 0;
    unreadMessages = 0;
    chatDraft = "";
    chatSending = false;
    voiceEnabled = false;
    voiceRequestPending = false;
    localVoiceStream?.getTracks().forEach(track => track.stop());
    localVoiceStream = null;
    closeVoiceConnections();
    peers.clear();
    for (const visual of visuals.values()) disposeVisual(visual);
    visuals.clear();
    roomLimit = maxRoomLimit;
    isRoomOwner = false;
    roomJoinedAt = 0;
    roomStarted = false;
    roomStartedAt = 0;
    if (BB.Crowd && oldPedTarget) BB.Crowd.pedTarget = oldPedTarget;
    if (BB.Traffic) BB.Traffic.friendVehicles = 0;
    const oldChannel = channel;
    channel = null;
    if (oldChannel && supabase) await supabase.removeChannel(oldChannel);
    setInviteHash("");
    statusText = "Create a room or enter an invite code.";
    statusColor = "#cfe0f5";
    updateFriendsToggle();
    renderPanel();
  }

  async function connectRoom(code, options = {}) {
    code = cleanCode(code);
    if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) {
      setStatus("Enter the 8-character invite code.", "#ffb888");
      return;
    }
    await leaveRoom();
    const attempt = ++connectionGeneration;
    isRoomOwner = options.isRoomOwner === true && validRoomLimit(options.maxPlayers);
    roomLimit = isRoomOwner ? options.maxPlayers : maxRoomLimit;
    roomJoinedAt = Date.now();
    roomStarted = false;
    roomStartedAt = 0;
    roomCode = code;
    setInviteHash(code);
    setStatus("Connecting to room…");

    try {
      const client = await getSupabase();
      const nextChannel = client.channel(`patnacity-${code}`, {
        config: {
          broadcast: { self: false },
          presence: { key: playerId },
          private: false
        }
      });
      channel = nextChannel;
      nextChannel
        .on("broadcast", { event: "player-state" }, ({ payload }) => receiveState(payload))
        .on("broadcast", { event: "chat-message" }, ({ payload }) => receiveChat(payload))
        .on("broadcast", { event: "voice-state" }, ({ payload }) => {
          if (!payload || payload.id === playerId || !members.has(payload.id)) return;
          if (payload.enabled === true) voiceEnabledMembers.add(payload.id);
          else {
            voiceEnabledMembers.delete(payload.id);
            closeVoicePeer(payload.id);
          }
          syncVoiceConnections();
          renderPanel();
        })
        .on("broadcast", { event: "voice-signal" }, ({ payload }) => {
          receiveVoiceSignal(payload).catch(error => {
            console.error("[PatnaCity multiplayer] Voice signaling failed:", error);
            setStatus("Voice chat could not connect. Check microphone permission and network.", "#ff9b87");
          });
        })
        .on("broadcast", { event: "room-start" }, ({ payload }) => {
          roomStarted = true;
          roomStartedAt = Number(payload?.startedAt) || Date.now();
          enterStartedGame(payload?.place);
        })
        .on("presence", { event: "sync" }, syncRoster)
        .on("presence", { event: "join" }, syncRoster)
        .on("presence", { event: "leave" }, syncRoster);

      await new Promise((resolve, reject) => {
        let settled = false;
        const timeout = setTimeout(() => {
          if (!settled && attempt === connectionGeneration) {
            settled = true;
            reject(new Error("Supabase Realtime did not respond. Check the project Realtime setting."));
          }
        }, 12000);
        nextChannel.subscribe(async status => {
          if (attempt !== connectionGeneration) {
            if (!settled) {
              settled = true;
              clearTimeout(timeout);
              resolve();
            }
            return;
          }
          if (status === "SUBSCRIBED" && !settled) {
            try {
              await trackPresence();
              settled = true;
              clearTimeout(timeout);
              resolve();
            } catch (error) {
              settled = true;
              clearTimeout(timeout);
              reject(error);
            }
          } else if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(status) && !settled) {
            settled = true;
            clearTimeout(timeout);
            reject(new Error(`Realtime connection failed (${status}).`));
          }
        });
      });

      if (attempt !== connectionGeneration) return;
      panel.open = true;
      syncRoster();
    } catch (error) {
      if (attempt !== connectionGeneration) return;
      console.error("[PatnaCity multiplayer]", error);
      if (channel) await leaveRoom();
      else {
        roomCode = "";
        setInviteHash("");
      }
      setStatus(error.message || "Could not connect. Check Supabase Realtime settings.", "#ff9b87");
    }
  }

  function renderPanel() {
    if (!content) return;
    const activeChatInput = content.querySelector("#friends-chat-input");
    const restoreChatFocus = document.activeElement === activeChatInput;
    const chatSelection = restoreChatFocus ? [activeChatInput.selectionStart, activeChatInput.selectionEnd] : null;
    content.replaceChildren();
    element("p", "", statusText).style.color = statusColor;

    if (!channel || !roomCode) {
      const input = element("input", "", undefined);
      input.id = "friends-code";
      input.placeholder = "8-character invite code";
      input.maxLength = 8;
      input.autocomplete = "off";
      input.spellcheck = false;
      input.value = validRoomFromHash;
      input.addEventListener("input", () => {
        input.value = cleanCode(input.value);
      });
      input.addEventListener("keydown", event => {
        if (event.key === "Enter") connectRoom(input.value);
      });
      const limitLabel = element("label", "fr-note", "Maximum players in this room");
      limitLabel.htmlFor = "friends-room-limit";
      const limitSelect = element("select", "", undefined);
      limitSelect.id = "friends-room-limit";
      for (let count = 1; count <= maxRoomLimit; count++) {
        const option = document.createElement("option");
        option.value = String(count);
        option.textContent = `${count} ${count === 1 ? "player" : "players"}`;
        option.selected = count === 2;
        limitSelect.append(option);
      }
      const row = element("div", "fr-row", undefined);
      button(row, "Create room", () => connectRoom(createRoomCode(), {
        isRoomOwner: true,
        maxPlayers: Number(limitSelect.value)
      }), true);
      button(row, "Join with code", () => connectRoom(input.value));
      element("div", "fr-note", "You can play with just 1 player. A car carries up to 4 passengers; a bike or scooter carries 1.");
      return;
    }

    element("h3", "", "Room invite");
    element("div", "fr-code", roomCode);
    const linkRow = element("div", "fr-row", undefined);
    button(linkRow, "Copy invite link", async event => {
      const url = inviteUrl();
      try {
        await navigator.clipboard.writeText(url);
        event.currentTarget.textContent = "Copied";
      } catch {
        window.prompt("Copy this invite link", url);
      }
    }, true);
    button(linkRow, "WhatsApp", () => {
      const url = inviteUrl();
      window.open(`https://wa.me/?text=${encodeURIComponent(`Join my PatnaCity room: ${url}`)}`, "_blank", "noopener");
    });

    const ids = [...members].sort();
    element("h3", "", `Players · ${ids.length} joined (max ${roomLimit})`);
    let remoteIndex = 0;
    for (const id of ids) {
      const own = id === playerId;
      const peer = own ? localState : peers.get(id);
      const slot = own ? 0 : ++remoteIndex;
      const row = element("div", "fr-player", undefined);
      const dot = element("i", "fr-dot", undefined, row);
      dot.style.background = colors[slot % colors.length];
      const label = own ? `${playerName} (you)` : friendName(id, slot);
      const stateLabel = peer?.rideWith ? " · passenger" : peer?.vehicleType ? " · driving" : "";
      const voiceLabel = !own && voiceEnabledMembers.has(id) ? " · mic on" : "";
      const playerInfo = element("span", "", undefined, row);
      element("span", "", `${label}${stateLabel}${voiceLabel}`, playerInfo);
      if (!own) {
        const location = element("small", "fr-location", friendLocationLabel(id), playerInfo);
        location.dataset.friendLocation = id;
      }

      if (!own) {
        const locate = button(row, "Locate", () => locateFriend(id));
        locate.dataset.friendLocate = id;
        locate.disabled = friendDistance(id) === null;
        if (peer?.vehicleType && !ridingWith && !BB.player?.veh &&
            riderIds(id).length < passengerLimitFor(peer.vehicleType)) {
          button(row, `Ride ${vehicleLabel(peer.vehicleType)}`, () => startRide(id));
        }
      } else if (ridingWith) {
        button(row, "Exit ride", exitRide);
      }
    }

    element("h3", "", "Room chat");
    const chatBox = element("div", "fr-chat");
    chatBox.id = "friends-chat-log";
    chatBox.setAttribute("role", "log");
    chatBox.setAttribute("aria-live", "polite");
    if (chatMessages.length) {
      for (const message of chatMessages) {
        const line = element("div", "fr-chat-message", undefined, chatBox);
        const sender = element("b", "", `${message.name}: `, line);
        sender.title = new Date(message.timestamp).toLocaleTimeString();
        element("span", "", message.text, line);
      }
      chatBox.scrollTop = chatBox.scrollHeight;
    } else {
      element("div", "fr-chat-empty", "Send a message to everyone in the room.", chatBox);
    }
    const chatRow = element("div", "fr-row");
    const chatInput = element("input", "fr-chat-input", undefined, chatRow);
    chatInput.id = "friends-chat-input";
    chatInput.maxLength = maxChatLength;
    chatInput.autocomplete = "off";
    chatInput.placeholder = "Type a message…";
    chatInput.value = chatDraft;
    chatInput.addEventListener("input", () => { chatDraft = chatInput.value; });
    chatInput.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        sendChat();
      }
    });
    button(chatRow, chatSending ? "Sending…" : "Send", sendChat, true).disabled = chatSending;

    const voiceRow = element("div", "fr-row");
    button(voiceRow, voiceEnabled ? "Mute microphone" : voiceRequestPending ? "Updating voice…" : "Enable voice", toggleVoice, true)
      .disabled = voiceRequestPending;
    element("div", "fr-voice-note", "Voice chat: both players enable their mic. HTTPS and microphone permission are required.");

    const footer = element("div", "fr-row", undefined);
    if (isRoomOwner) {
      button(footer, roomStarted ? "Started" : "Start game", startRoomGame, true).disabled = roomStarted;
    } else {
      button(footer, roomStarted ? "Game starting…" : "Waiting for host", roomStarted ? () => panel.open = false : () => setStatus("Only the room host can start the game.", "#cfe0f5"), true);
    }
    button(footer, "Back to game", () => { panel.open = false; });
    button(footer, "Leave room", () => leaveRoom());
    element("div", "fr-note", "Use Locate to follow a friend on the live map; press M or Esc to return. Invite codes are private links.");
    if (restoreChatFocus) {
      const nextInput = content.querySelector("#friends-chat-input");
      nextInput?.focus();
      if (chatSelection) nextInput?.setSelectionRange(...chatSelection);
    }
  }

  function canBoard(id) {
    const driver = peers.get(id);
    const player = BB.player;
    if (!driver || !player || player.veh || driver.rideWith || !driver.vehicleType) return false;
    return Math.hypot(player.x - driver.x, player.y - worldY(driver)) <= 10 * BB.U;
  }

  function riderIds(driverId) {
    const ids = [...peers.entries()]
      .filter(([id, state]) => id !== playerId && state.rideWith === driverId)
      .map(([id]) => id);
    if (ridingWith === driverId) ids.push(playerId);
    return [...new Set(ids)].sort();
  }

  function isTwoWheeler(type) {
    return /bike|cycle|cruiser|scooter|moped|motorcycle/i.test(type || "");
  }

  function passengerLimitFor(type) {
    return isTwoWheeler(type) ? bikePassengerLimit : passengerLimit;
  }

  function vehicleLabel(type) {
    if (/scooter/i.test(type || "")) return "scooter";
    if (isTwoWheeler(type)) return "bike";
    return "car";
  }

  function seatPosition(driver, vehicleType, seatIndex) {
    const seat = isTwoWheeler(vehicleType) ? { forward: -0.56, side: 0 } : [
      { forward: 0.15, side: 0.52 },
      { forward: -0.48, side: -0.48 },
      { forward: -0.48, side: 0.48 },
      { forward: -0.83, side: 0 }
    ][seatIndex] || { forward: -0.48, side: 0 };
    const heading = driver.heading || 0;
    const scale = BB.U || 1;
    const driverY = worldY(driver);
    return {
      x: driver.x + (Math.sin(heading) * seat.forward + Math.cos(heading) * seat.side) * scale,
      y: driverY + (-Math.cos(heading) * seat.forward + Math.sin(heading) * seat.side) * scale,
      h: driver.h || 0,
      heading
    };
  }

  function startRide(driverId) {
    const driver = peers.get(driverId);
    if (!driver || !canBoard(driverId)) {
      setStatus("Move close to a friend who is driving, then try again.", "#ffb888");
      return;
    }
    const occupied = riderIds(driverId).length;
    if (occupied >= passengerLimitFor(driver.vehicleType)) {
      setStatus(`That ${vehicleLabel(driver.vehicleType)} already has all its passenger seats filled.`, "#ffb888");
      return;
    }
    ridingWith = driverId;
    BB.keys = {};
    BB.pressed = {};
    panel.open = false;
    renderPanel();
  }

  function exitRide() {
    const driver = peers.get(ridingWith);
    if (driver) {
      const seat = riderIds(ridingWith).indexOf(playerId);
      const position = seatPosition(driver, driver.vehicleType, Math.max(0, seat));
      const heading = position.heading;
      const scale = BB.U || 1;
      const player = BB.player;
      if (player) {
        player.x = position.x + Math.cos(heading) * 1.1 * scale;
        player.y = position.y + Math.sin(heading) * 1.1 * scale;
        player.h = position.h;
        player.heading = heading;
        player.air = 0;
        player.airV = 0;
      }
    }
    ridingWith = "";
    renderPanel();
  }

  function applyRidePosition() {
    if (!ridingWith) return;
    const driver = peers.get(ridingWith);
    if (!driver || !driver.vehicleType) {
      exitRide();
      return;
    }
    const player = BB.player;
    if (!player || player.veh) {
      ridingWith = "";
      return;
    }
    const riders = riderIds(ridingWith);
    const position = seatPosition(driver, driver.vehicleType, Math.max(0, riders.indexOf(playerId)));
    player.x = position.x;
    player.y = position.y;
    player.h = position.h;
    player.heading = position.heading;
    player.air = 0;
    player.airV = 0;
    player.moving = false;
    player.running = false;
    BB.keys = {};
    BB.pressed = {};
  }

  function onMovementKey(event) {
    if (!ridingWith || event.code === "Escape") return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function publishState() {
    if (!channel || !BB.player || !["play", "map"].includes(BB.mode)) return;
    applyRidePosition();
    const state = currentLocalState();
    if (!state || !Number.isFinite(state.x) || !Number.isFinite(state.y)) return;
    localState = state;
    peers.set(playerId, state);
    updateFriendLocations();
    channel.send({ type: "broadcast", event: "player-state", payload: state })
      .then(result => {
        if (result !== "ok") console.warn("[PatnaCity multiplayer] State update:", result);
      })
      .catch(error => console.warn("[PatnaCity multiplayer] State update failed:", error));
    if (lastVehicleType !== state.vehicleType) {
      lastVehicleType = state.vehicleType;
      renderPanel();
    }
  }

  function seatPoseFor(state) {
    if (!state?.rideWith) return state;
    const driver = peers.get(state.rideWith);
    if (!driver?.vehicleType) return state;
    const riders = riderIds(state.rideWith);
    const index = Math.max(0, riders.indexOf(state.id));
    const position = seatPosition(driver, driver.vehicleType, index);
    return {
      ...state,
      x: position.x,
      y: position.h,
      z: position.y,
      h: position.h,
      heading: position.heading,
      vehicleType: null
    };
  }

  function randomLook(index) {
    const shirts = ["#c8442f", "#1f6f8b", "#d9a521", "#2e8b57", "#7b4fa0", "#d1497a", "#3f51b5", "#e0782e"];
    const pants = ["#2b3a55", "#33302b", "#3b4a2f", "#20242c", "#4a4038", "#26323f", "#5a5247", "#1e2a38"];
    return {
      shirt: shirts[index % shirts.length],
      pants: pants[index % pants.length],
      skin: "#b07a54",
      hair: "#161616",
      moustache: index % 2 === 1,
      height: 1.72,
      age: 25,
      belly: 1
    };
  }

  function disposeVisual(visual) {
    if (visual.man) {
      visual.man.removeFromParent();
      BB.People3D?.release?.(visual.man);
    }
    if (visual.mesh) {
      visual.mesh.removeFromParent();
      visual.mesh.traverse?.(child => {
        child.geometry?.dispose?.();
        if (Array.isArray(child.material)) child.material.forEach(material => material.dispose());
        else child.material?.dispose?.();
      });
    }
  }

  function makePerson(index) {
    if (BB.People3D?.make) {
      const man = BB.People3D.make(randomLook(index));
      BB.R3.scene.add(man);
      return { man, kind: "person" };
    }
    const group = new THREE.Group();
    const material = new THREE.MeshBasicMaterial({ color: colors[index % colors.length] });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.05, 0.35), material);
    body.position.y = 0.85;
    group.add(body);
    BB.R3.scene.add(group);
    return { mesh: group, kind: "person" };
  }

  function makeVehicle(type, index) {
    const group = new THREE.Group();
    const spec = BB.VSPEC?.[type] || BB.VSPEC?.car || { w: 2, h: 4 };
    const scale = BB.U || 1;
    const width = Math.max(1.3, spec.w || 2) / scale;
    const length = Math.max(2.4, spec.h || 4) / scale;
    const bodyMaterial = new THREE.MeshBasicMaterial({ color: colors[index % colors.length] });
    const trimMaterial = new THREE.MeshBasicMaterial({ color: "#162439" });
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, 0.68, length), bodyMaterial);
    body.position.y = 0.56;
    group.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.68, 0.55, length * 0.48), trimMaterial);
    cabin.position.set(-width * 0.06, 1.12, 0);
    group.add(cabin);
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const wheel = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.2), trimMaterial);
        wheel.position.set(side * width * 0.34, 0.24, end * length * 0.37);
        group.add(wheel);
      }
    }
    group.scale.setScalar(scale);
    BB.R3.scene.add(group);
    return { mesh: group, kind: type };
  }

  function ensureVisual(id, peer, index) {
    const type = peer.vehicleType || "person";
    let visual = visuals.get(id);
    if (visual?.kind === type) return visual;
    if (visual) disposeVisual(visual);
    visual = type === "person" ? makePerson(index) : makeVehicle(type, index);
    visuals.set(id, visual);
    return visual;
  }

  function renderPeers() {
    frameId = requestAnimationFrame(renderPeers);
    installFriendMapLayer();
    if (BB.mode === "map" && trackedFriendId) {
      const position = worldPosition(peers.get(trackedFriendId));
      if (position && friendDistance(trackedFriendId) !== null && BB.bigMap?.view) {
        BB.bigMap.view.cx = position.x;
        BB.bigMap.view.cy = position.y;
      } else {
        trackedFriendId = "";
      }
    } else if (BB.mode !== "map") {
      trackedFriendId = "";
    }
    const toggleDisplay = BB.mode === "play" ? "block" : "none";
    if (toggle.style.display !== toggleDisplay) toggle.style.display = toggleDisplay;
    if (!BB.R3?.scene || !BB.player) return;
    if (BB.mode === "play") applyRidePosition();

    const time = performance.now();
    const amount = 1 - Math.exp(-Math.max(0, time - (renderPeers.lastTime || time)) / 150);
    renderPeers.lastTime = time;
    const slots = [...members].filter(id => id !== playerId).sort();
    const nearbyLimit = BB.Traffic?.lite?.() || BB.settings?.quality === "low" ? 3 : 7;
    let visibleCount = 0;
    let vehicleCount = 0;

    slots.forEach((id, index) => {
      const raw = peers.get(id);
      if (!raw) return;
      const state = seatPoseFor(raw);
      const distance = Math.hypot(BB.player.x - state.x, BB.player.y - worldY(state)) / (BB.U || 1);
      const visual = ensureVisual(id, state, index + 1);
      const model = visual.man || visual.mesh;
      if (distance > 150 || visibleCount >= nearbyLimit) {
        model.visible = false;
        return;
      }
      visibleCount++;
      if (state.vehicleType) vehicleCount++;
      const x = model.position.x;
      const z = model.position.z;
      const speed = Math.hypot(state.tx - state.x, state.tz - state.z);
      state.x += (state.tx - state.x) * amount;
      state.y += (state.ty - state.y) * amount;
      state.z += (state.tz - state.z) * amount;
      state.a += Math.atan2(Math.sin(state.ta - state.a), Math.cos(state.ta - state.a)) * amount;
      model.visible = true;
      model.position.set(state.x, state.y, state.z);
      model.rotation.y = state.a;
      if (visual.man && BB.People3D?.animate) {
        const passenger = Boolean(raw.rideWith);
        BB.People3D.animate(visual.man, BB.time, {
          moving: !passenger && speed > 0.3 * BB.U,
          speed: passenger ? 0 : speed,
          running: !passenger && speed > 2.8 * BB.U,
          sit: passenger
        });
      }
      if (model.position.x !== x || model.position.z !== z) {
        model.updateMatrixWorld(true);
      }
    });

    for (const [id, visual] of visuals) {
      if (!members.has(id)) {
        disposeVisual(visual);
        visuals.delete(id);
      }
    }
    if (BB.Traffic) BB.Traffic.friendVehicles = vehicleCount;
    if (BB.Crowd && oldPedTarget) {
      BB.Crowd.pedTarget = () => Math.max(0, oldPedTarget() - visibleCount);
    }
  }

  function openFriends() {
    panel.style.display = "";
    panel.open = true;
    unreadMessages = 0;
    updateFriendsToggle();
    renderPanel();
  }

  const toggle = document.createElement("button");
  toggle.id = "patnacity-friends-toggle";
  toggle.type = "button";
  toggle.textContent = "👥 Friends & Chat";
  toggle.addEventListener("pointerdown", event => event.stopPropagation());
  toggle.addEventListener("click", openFriends);
  document.body.append(toggle);
  panel.addEventListener("toggle", () => {
    if (panel.open) {
      unreadMessages = 0;
      updateFriendsToggle();
    }
  });

  for (const eventName of ["pointerdown", "touchstart", "click", "keydown"]) {
    panel.addEventListener(eventName, event => event.stopPropagation());
  }
  window.addEventListener("keydown", onMovementKey, true);
  window.addEventListener("keyup", onMovementKey, true);
  window.addEventListener("pagehide", () => {
    cancelAnimationFrame(frameId);
    localVoiceStream?.getTracks().forEach(track => track.stop());
    closeVoiceConnections();
    if (channel && supabase) supabase.removeChannel(channel);
  });

  window.BB_WANT_FRIENDS && openFriends();
  window.BB_WANT_FRIENDS = false;
  window.BB.Friends = { open: openFriends };
  updateFriendsToggle();
  renderPanel();
  renderPeers();
  sendTimer = setInterval(publishState, 100);
  if (validRoomFromHash) {
    openFriends();
    connectRoom(validRoomFromHash);
  }
})();
