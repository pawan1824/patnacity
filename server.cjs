const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || "127.0.0.1";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".bin": "application/octet-stream",
  ".webmanifest": "application/manifest+json"
};

function localFile(requestPath) {
  const clean = decodeURIComponent(requestPath.split("?")[0]).replace(/^\/+/, "");
  const resolved = path.resolve(root, clean || "index.html");
  if (!resolved.startsWith(root + path.sep)) return null;
  return fs.existsSync(resolved) && fs.statSync(resolved).isFile() ? resolved : null;
}

http.createServer((request, response) => {
  const requestPath = request.url || "/";
  const pathname = requestPath.split("?")[0];

  if (request.method === "POST" || request.method === "PUT" || request.method === "PATCH") {
    response.writeHead(204, { "cache-control": "no-store" });
    response.end();
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { "allow": "GET, HEAD" });
    response.end();
    return;
  }

  const file = localFile(pathname);
  if (file) {
    const ext = path.extname(file).toLowerCase();
    response.writeHead(200, {
      "content-type": mime[ext] || "application/octet-stream",
      "cache-control": ext === ".html" ? "no-cache" : "public, max-age=300"
    });
    if (request.method === "HEAD") response.end();
    else fs.createReadStream(file).pipe(response);
    return;
  }

  response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  response.end("File not found in the PatnaCity project.");
}).listen(port, host, () => {
  console.log(`PatnaCity preview: http://${host}:${port}`);
});
