# -*- coding: utf-8 -*-
import os, threading, functools, http.server, socketserver, time
APP_DIR = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊\app"
OUT_DIR = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊\tools\_smoke"
PORT = 8124
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
threading.Thread(target=lambda: socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(H, directory=APP_DIR)).serve_forever(), daemon=True).start()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    page = b.new_page(viewport={"width": 1440, "height": 900})
    page.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    page.wait_for_timeout(800)
    page.locator('.scheme-card[data-scheme="badge"]').click()
    page.locator('.product-tab[data-product="magnet"]').click()
    page.wait_for_timeout(500)
    info = page.evaluate("""() => {
      const svg = document.querySelector('#artworkHost svg');
      const sr = svg.getBoundingClientRect();
      const out = [];
      const kids = Array.from(svg.children);
      kids.forEach((k, i) => {
        const r = k.getBoundingClientRect();
        const tag = k.tagName + (k.getAttribute('transform') ? ' ' + k.getAttribute('transform').slice(0,40) : '');
        if (r.left < sr.left || r.right > sr.right || r.top < sr.top || r.bottom > sr.bottom) {
          out.push({ i, tag, left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) });
        }
      });
      return { svgRect: {l: Math.round(sr.left), r: Math.round(sr.right), t: Math.round(sr.top), b: Math.round(sr.bottom)}, kids: kids.length, overflow: out.slice(0, 20) };
    }""")
    print(info)
    page.locator('#artworkHost').screenshot(path=os.path.join(OUT_DIR, "magnet_only.png"))
    b.close()