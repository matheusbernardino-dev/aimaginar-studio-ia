import http.server, socketserver, json, os, urllib.parse

PORT = 3000
WEB_DIR = r"C:\AImaginar\studio-ia\dist"
OUTPUTS_DIR = os.path.abspath(r"C:\AImaginar\Fooocus_win64_2-5-0\Fooocus\outputs")

class StudioHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_POST(self):
        if self.path == "/api/delete":
            length = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            paths = body.get("paths", [])
            deleted = 0
            for raw in paths:
                # Extrai o caminho relativo depois de /file=
                clean = urllib.parse.unquote(raw.split("/file=")[-1]).split("?")[0].lstrip("/\\")
                if clean.startswith("outputs/") or clean.startswith("outputs\\"):
                    clean = clean[8:]
                target = os.path.abspath(os.path.join(OUTPUTS_DIR, clean))
                # Proteção: só apaga se estiver mesmo dentro da pasta outputs
                if target.startswith(OUTPUTS_DIR) and os.path.isfile(target):
                    os.remove(target)
                    deleted += 1
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"deleted": deleted}).encode("utf-8"))
        else:
            self.send_response(404)
            self.end_headers()

with socketserver.TCPServer(("127.0.0.1", PORT), StudioHandler) as httpd:
    httpd.serve_forever()
