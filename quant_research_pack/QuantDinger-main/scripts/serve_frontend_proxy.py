"""
Serve QuantDinger's prebuilt frontend locally and proxy /api/* to the backend.

Usage:
    python scripts/serve_frontend_proxy.py

Optional environment variables:
    FRONTEND_PORT=8888
    BACKEND_BASE=http://127.0.0.1:5000
"""
from __future__ import annotations

import mimetypes
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin
from urllib.request import Request, urlopen


ROOT_DIR = Path(__file__).resolve().parents[1]
FRONTEND_DIST = ROOT_DIR / "frontend" / "dist"
BACKEND_BASE = os.getenv("BACKEND_BASE", "http://127.0.0.1:5000").rstrip("/")
FRONTEND_PORT = int(os.getenv("FRONTEND_PORT", "8888"))
API_PREFIX = "/api/"
STATIC_CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".map": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".eot": "application/vnd.ms-fontobject",
}


class FrontendProxyHandler(BaseHTTPRequestHandler):
    server_version = "QuantDingerLocalFrontend/1.0"

    def do_GET(self) -> None:
        if self.path.startswith(API_PREFIX):
            self._proxy_request()
            return
        if self.path == "/health":
            self._write_text(200, "OK")
            return
        self._serve_static()

    def do_HEAD(self) -> None:
        if self.path.startswith(API_PREFIX):
            self._proxy_request()
            return
        if self.path == "/health":
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            return
        self._serve_static(send_body=False)

    def do_POST(self) -> None:
        self._proxy_request()

    def do_PUT(self) -> None:
        self._proxy_request()

    def do_PATCH(self) -> None:
        self._proxy_request()

    def do_DELETE(self) -> None:
        self._proxy_request()

    def do_OPTIONS(self) -> None:
        if self.path.startswith(API_PREFIX):
            self._proxy_request()
            return
        self.send_response(204)
        self.send_header("Allow", "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS")
        self.end_headers()

    def log_message(self, format: str, *args) -> None:
        print("%s - - [%s] %s" % (self.address_string(), self.log_date_time_string(), format % args))

    def _proxy_request(self) -> None:
        target_url = urljoin(BACKEND_BASE + "/", self.path.lstrip("/"))
        content_length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(content_length) if content_length else None

        headers = {}
        for key, value in self.headers.items():
            lower = key.lower()
            if lower in {"host", "connection", "content-length"}:
                continue
            headers[key] = value
        headers["X-Forwarded-Host"] = self.headers.get("Host", f"127.0.0.1:{FRONTEND_PORT}")
        headers["X-Forwarded-Proto"] = "http"

        request = Request(target_url, data=body, headers=headers, method=self.command)
        try:
            with urlopen(request, timeout=60) as response:
                payload = response.read()
                self.send_response(response.status)
                for key, value in response.headers.items():
                    lower = key.lower()
                    if lower in {"transfer-encoding", "connection", "content-length"}:
                        continue
                    self.send_header(key, value)
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(payload)
        except HTTPError as exc:
            payload = exc.read()
            self.send_response(exc.code)
            for key, value in exc.headers.items():
                lower = key.lower()
                if lower in {"transfer-encoding", "connection", "content-length"}:
                    continue
                self.send_header(key, value)
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(payload)
        except URLError as exc:
            self._write_text(502, f"Backend unavailable: {exc}")

    def _serve_static(self, send_body: bool = True) -> None:
        rel_path = self.path.split("?", 1)[0].split("#", 1)[0]
        rel_path = rel_path.lstrip("/") or "index.html"
        requested = (FRONTEND_DIST / rel_path).resolve()

        if not str(requested).startswith(str(FRONTEND_DIST.resolve())):
            self._write_text(403, "Forbidden")
            return

        if requested.is_dir():
            requested = requested / "index.html"

        if not requested.exists():
            requested = FRONTEND_DIST / "index.html"

        if not requested.exists():
            self._write_text(404, "frontend/dist not found")
            return

        content = requested.read_bytes()
        content_type = STATIC_CONTENT_TYPES.get(requested.suffix.lower())
        if content_type is None:
            guessed, _ = mimetypes.guess_type(str(requested))
            content_type = guessed or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        if send_body:
            self.wfile.write(content)

    def _write_text(self, status: int, message: str) -> None:
        payload = message.encode("utf-8", errors="replace")
        self.send_response(status)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(payload)


def main() -> None:
    if not FRONTEND_DIST.exists():
        raise SystemExit(f"frontend dist directory not found: {FRONTEND_DIST}")

    server = ThreadingHTTPServer(("127.0.0.1", FRONTEND_PORT), FrontendProxyHandler)
    print(f"Frontend: http://127.0.0.1:{FRONTEND_PORT}")
    print(f"Backend proxy: {BACKEND_BASE}{API_PREFIX}")
    server.serve_forever()


if __name__ == "__main__":
    main()
