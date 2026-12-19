#!/usr/bin/env python3
"""Serve review.html + one video (with HTTP Range so seeking works).
Usage: python serve.py <video-file> [port]
Prints the review URL on the first line, then keeps running until killed."""
import mimetypes, os, re, socket, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = os.path.join(HERE, "..", "assets", "review.html")

if len(sys.argv) < 2 or not os.path.isfile(sys.argv[1]):
    sys.exit("usage: serve.py <video-file> [port]")
VIDEO = os.path.abspath(sys.argv[1])
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 0
MIME = mimetypes.guess_type(VIDEO)[0] or "video/mp4"


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send_file(self, path, mime, rng=None):
        size = os.path.getsize(path)
        start, end = 0, size - 1
        code = 200
        if rng:
            m = re.match(r"bytes=(\d*)-(\d*)", rng)
            if m:
                if m.group(1):
                    start = int(m.group(1))
                    if m.group(2):
                        end = min(int(m.group(2)), size - 1)
                elif m.group(2):
                    start = max(size - int(m.group(2)), 0)
                if start > end or start >= size:
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.end_headers()
                    return
                code = 206
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1))
        if code == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.command == "HEAD":
            return
        try:
            with open(path, "rb") as f:
                f.seek(start)
                left = end - start + 1
                while left > 0:
                    chunk = f.read(min(1 << 20, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        p = self.path.split("?")[0].split("#")[0]
        if p in ("/", "/review.html"):
            self._send_file(PAGE, "text/html; charset=utf-8")
        elif p == "/video":
            self._send_file(VIDEO, MIME, self.headers.get("Range"))
        else:
            self.send_error(404)


srv = ThreadingHTTPServer(("127.0.0.1", PORT), H)
port = srv.server_address[1]
print(f"http://127.0.0.1:{port}/review.html#v=/video&name={quote(os.path.basename(VIDEO))}", flush=True)
try:
    srv.serve_forever()
except KeyboardInterrupt:
    pass
