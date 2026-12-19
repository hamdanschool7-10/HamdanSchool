#!/usr/bin/env node
// Node fallback for serve.py (no dependencies).
// Usage: node serve.mjs <video-file> [port]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const page = path.join(here, "..", "assets", "review.html");
const video = process.argv[2] && path.resolve(process.argv[2]);
if (!video || !fs.existsSync(video)) {
  console.error("usage: serve.mjs <video-file> [port]");
  process.exit(1);
}
const port = Number(process.argv[3] || 0);
const mimes = { ".mp4": "video/mp4", ".mov": "video/quicktime", ".webm": "video/webm", ".m4v": "video/mp4", ".mkv": "video/x-matroska" };
const vmime = mimes[path.extname(video).toLowerCase()] || "video/mp4";

function send(req, res, file, mime) {
  const size = fs.statSync(file).size;
  let start = 0, end = size - 1, code = 200;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || "");
  if (m && mime !== "text/html; charset=utf-8") {
    if (m[1]) { start = +m[1]; if (m[2]) end = Math.min(+m[2], size - 1); }
    else if (m[2]) start = Math.max(size - +m[2], 0);
    if (start > end || start >= size) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); }
    code = 206;
  }
  const h = { "Content-Type": mime, "Accept-Ranges": "bytes", "Content-Length": end - start + 1, "Cache-Control": "no-store" };
  if (code === 206) h["Content-Range"] = `bytes ${start}-${end}/${size}`;
  res.writeHead(code, h);
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(file, { start, end }).on("error", () => res.destroy()).pipe(res);
}

const srv = http.createServer((req, res) => {
  const p = req.url.split("?")[0].split("#")[0];
  if (p === "/" || p === "/review.html") send(req, res, page, "text/html; charset=utf-8");
  else if (p === "/video") send(req, res, video, vmime);
  else { res.writeHead(404); res.end(); }
});
srv.listen(port, "127.0.0.1", () => {
  console.log(`http://127.0.0.1:${srv.address().port}/review.html#v=/video&name=${encodeURIComponent(path.basename(video))}`);
});
