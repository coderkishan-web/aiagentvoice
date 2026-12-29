from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend"
ENV_FILE = ROOT / ".env"


def load_env():
    env = {}
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    return env


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(FRONTEND), **kwargs)

    def end_headers(self):
        if not self.path.split("?", 1)[0] == "/env.js":
            self.send_header("Cache-Control", "public, max-age=180")
        super().end_headers()

    def do_GET(self):
        if self.path.split("?", 1)[0] == "/env.js":
            env = load_env()
            keys = []
            for k, v in env.items():
                if k.startswith("GROQ_API_KEY") and v and v not in keys:
                    keys.append(v)
            payload = f"window.__EKA_ENV__={json.dumps({'GROQ_API_KEY': keys[0] if keys else '', 'GROQ_API_KEYS': keys})};".encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/javascript; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        super().do_GET()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8000), Handler)
    print("Serving EKA on http://127.0.0.1:8000 (reading .env)")
    server.serve_forever()
