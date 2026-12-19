# -*- coding: utf-8 -*-
"""快速冒烟测试：页面加载、交互、单文件导出。"""
import os, sys, threading, functools, http.server, socketserver, time

APP_DIR = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊\app"
OUT_DIR = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊\tools\_smoke"
PORT = 8123
os.makedirs(OUT_DIR, exist_ok=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(QuietHandler, directory=APP_DIR)
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", PORT), handler) as httpd:
        httpd.serve_forever()


threading.Thread(target=serve, daemon=True).start()
time.sleep(0.5)

from playwright.sync_api import sync_playwright

logs = []
with sync_playwright() as p:
    try:
        browser = p.chromium.launch(headless=True)
    except Exception as e:
        print("bundled chromium failed:", e)
        browser = p.chromium.launch(headless=True, executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe")
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1, accept_downloads=True)
    page = ctx.new_page()
    page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}"))
    page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
    page.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    page.wait_for_timeout(1200)
    print("title:", page.title())
    print("scheme cards:", page.locator(".scheme-card").count())
    print("artwork svg:", page.locator("#artworkHost svg").count())
    print("preflight items:", page.locator(".pf-item").count())
    print("elements:", page.locator(".element-row").count())
    page.screenshot(path=os.path.join(OUT_DIR, "01_home.png"))

    # badge scheme
    page.locator('.scheme-card[data-scheme="badge"]').click()
    page.wait_for_timeout(400)
    print("recipe:", page.locator("#infoRecipe").inner_text())
    page.screenshot(path=os.path.join(OUT_DIR, "02_badge.png"))

    # magnet + all guides
    page.locator('.product-tab[data-product="magnet"]').click()
    page.wait_for_timeout(300)
    page.locator("#tgDieline").check()
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(OUT_DIR, "03_magnet_guides.png"))

    # source modal
    page.locator(".element-row").first.click()
    page.wait_for_timeout(300)
    print("source modal hidden:", page.locator("#sourceModal").get_attribute("class"))
    page.screenshot(path=os.path.join(OUT_DIR, "04_source.png"))
    page.locator("#sourceClose").click()

    # tote + tile + export tests
    page.locator('.product-tab[data-product="postcard"]').click()
    page.locator('.scheme-card[data-scheme="tile"]').click()
    page.wait_for_timeout(400)

    for btn, ext in [("#btnSvg", "svg"), ("#btnPdf", "pdf"), ("#btnPng", "png")]:
        with page.expect_download(timeout=60000) as dl:
            page.locator(btn).click()
        d = dl.value
        out = os.path.join(OUT_DIR, f"test_postcard.{ext}")
        d.save_as(out)
        print(ext, "=>", d.suggested_filename, os.path.getsize(out), "bytes")

    page.wait_for_timeout(500)
    print("records:", page.evaluate("window.__jiangAn.state.records.length"))
    page.screenshot(path=os.path.join(OUT_DIR, "05_after_export.png"))

    print("---- console ----")
    for l in logs:
        print(l)
    browser.close()