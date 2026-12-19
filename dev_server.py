"""Run Fog Mode during development while Docker is being prepared."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

from src.app import handler


class DevHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(Path(__file__).parent / "web"), **kwargs)

    def do_POST(self):
        if self.path != "/risk":
            self.send_error(404)
            return
        length = int(self.headers.get("Content-Length", "0"))
        if length > 16384:
            self.send_error(413)
            return
        result = handler({"body": self.rfile.read(length).decode("utf-8")}, None)
        body = result["body"].encode("utf-8")
        self.send_response(result["statusCode"])
        for name, value in result["headers"].items():
            self.send_header(name, value)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    print("Fog Mode is available at http://127.0.0.1:3000", flush=True)
    ThreadingHTTPServer((os.environ.get("FOG_HOST", "127.0.0.1"), 3000), DevHandler).serve_forever()
