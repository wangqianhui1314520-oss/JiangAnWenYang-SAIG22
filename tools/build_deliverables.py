# -*- coding: utf-8 -*-
"""生成「交付成品」：3 套 × 3 产品 × 3 格式 + 素材来源表。"""
import os, json, base64, threading, functools, http.server, socketserver, time, struct

ROOT = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊"
APP_DIR = os.path.join(ROOT, "app")
OUT_DIR = os.path.join(ROOT, "交付成品")
PORT = 8126

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

threading.Thread(target=lambda: socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(H, directory=APP_DIR)).serve_forever(), daemon=True).start()
time.sleep(0.4)

from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    page.wait_for_timeout(800)
    print("theme:", page.evaluate("window.__jiangAn.state.theme.name"))
    t0 = time.time()
    res = page.evaluate("""async () => {
        const t0 = performance.now();
        const r = await window.__jiangAn.buildAllBase64();
        return { count: r.count, files: r.files, ms: Math.round(performance.now() - t0) };
    }""")
    print(f"built {res['count']} files in {res['ms']} ms (wall {time.time()-t0:.1f}s)")
    print("errors:", errs)
    b.close()

os.makedirs(OUT_DIR, exist_ok=True)
total = 0
for f in res["files"]:
    path = os.path.join(OUT_DIR, f["path"].replace("/", os.sep))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = base64.b64decode(f["b64"])
    with open(path, "wb") as fh:
        fh.write(data)
    total += len(data)
    print(f"{len(data):>9}  {f['path']}")

print("total bytes:", total)

# 校验 PNG 尺寸 / DPI
for dirpath, _, names in os.walk(OUT_DIR):
    for n in sorted(names):
        if n.endswith(".png"):
            d = open(os.path.join(dirpath, n), "rb").read()
            w, h = struct.unpack(">II", d[16:24])
            i = d.find(b"pHYs")
            ppm = struct.unpack(">IIB", d[i + 4:i + 13]) if i > 0 else None
            print("PNG", n[:60], w, h, ppm)