# -*- coding: utf-8 -*-
import os, threading, functools, http.server, socketserver, time
APP_DIR = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊\app"
OUT_DIR = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊\tools\_smoke"
PORT = 8125
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
threading.Thread(target=lambda: socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(H, directory=APP_DIR)).serve_forever(), daemon=True).start()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    page = b.new_page(viewport={"width": 1440, "height": 900})
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    page.wait_for_timeout(600)
    # band postcard
    page.locator('.scheme-card[data-scheme="band"]').click()
    page.wait_for_timeout(300)
    page.locator("#artworkHost").screenshot(path=os.path.join(OUT_DIR, "band_postcard_art.png"))
    page.screenshot(path=os.path.join(OUT_DIR, "band_postcard_full.png"))
    # tile tote
    page.locator('.scheme-card[data-scheme="tile"]').click()
    page.locator('.product-tab[data-product="tote"]').click()
    page.wait_for_timeout(300)
    page.locator("#artworkHost").screenshot(path=os.path.join(OUT_DIR, "tile_tote_art.png"))
    # badge tote
    page.locator('.scheme-card[data-scheme="badge"]').click()
    page.wait_for_timeout(300)
    page.locator("#artworkHost").screenshot(path=os.path.join(OUT_DIR, "badge_tote_art.png"))
    # bagong all three (postcard)
    page.locator('.product-tab[data-product="postcard"]').click()
    page.evaluate("window.__jiangAn.applyTheme('巴公房子')")
    page.wait_for_timeout(300)
    for sk in ["tile", "badge", "band"]:
        page.evaluate(f"window.__jiangAn.selectScheme('{sk}')")
        page.wait_for_timeout(250)
        page.locator("#artworkHost").screenshot(path=os.path.join(OUT_DIR, f"bagong_{sk}.png"))
    # jianghanguan all three
    page.evaluate("window.__jiangAn.applyTheme('江汉关')")
    page.wait_for_timeout(300)
    for sk in ["tile", "badge", "band"]:
        page.evaluate(f"window.__jiangAn.selectScheme('{sk}')")
        page.wait_for_timeout(250)
        page.locator("#artworkHost").screenshot(path=os.path.join(OUT_DIR, f"jianghanguan_{sk}.png"))
    print("errors:", errs)
    b.close()