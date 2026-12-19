# -*- coding: utf-8 -*-
"""生成 5 张关键截图（1440×900 视口 @1.5x = 2160×1350）。"""
import os, threading, functools, http.server, socketserver, time, shutil

ROOT = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊"
APP_DIR = os.path.join(ROOT, "app")
SHOT_DIR = os.path.join(ROOT, "交付成品", "截图")
os.makedirs(SHOT_DIR, exist_ok=True)
PORT = 8127

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

threading.Thread(target=lambda: socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(H, directory=APP_DIR)).serve_forever(), daemon=True).start()
time.sleep(0.4)

from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1.5, accept_downloads=True)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
    page.wait_for_timeout(1400)
    page.evaluate("document.querySelector('#toast').classList.remove('show')")

    # 01 输入主题出 3 套
    page.screenshot(path=os.path.join(SHOT_DIR, "01-输入主题出3套.png"))

    # 02 母题出处卡
    page.locator(".element-row").first.click()
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(SHOT_DIR, "02-母题出处卡.png"))
    page.locator("#sourceClose").click()
    page.wait_for_timeout(200)

    # 03 三品套版画板：方案 B 圆章 + 帆布袋
    page.locator('.scheme-card[data-scheme="badge"]').click()
    page.locator('.product-tab[data-product="tote"]').click()
    page.wait_for_timeout(500)
    page.screenshot(path=os.path.join(SHOT_DIR, "03-三品套版_帆布袋.png"))

    # 04 出血 / 安全区 / 刀版线：冰箱贴 + 方案 B + 三个辅助线全开
    page.locator('.product-tab[data-product="magnet"]').click()
    page.wait_for_timeout(250)
    page.locator("#tgDieline").check()
    page.wait_for_timeout(500)
    page.screenshot(path=os.path.join(SHOT_DIR, "04-出血安全区刀版线_冰箱贴.png"))

    # 05 印前体检全绿 + 导出：方案 C 边饰 + 明信片
    page.locator('.scheme-card[data-scheme="band"]').click()
    page.locator('.product-tab[data-product="postcard"]').click()
    page.wait_for_timeout(400)
    page.locator("#tgDieline").is_checked()  # no-op
    with page.expect_download(timeout=60000) as dl:
        page.locator("#btnSvg").click()
    tmp = os.path.join(ROOT, "tools", "_smoke", "_shot5_export.svg")
    dl.value.save_as(tmp)
    page.wait_for_timeout(3200)  # 等 toast 消失
    page.evaluate("document.querySelector('#toast').classList.remove('show')")
    page.screenshot(path=os.path.join(SHOT_DIR, "05-印前体检全绿与导出.png"))

    print("errors:", errs)
    b.close()

shutil.copyfile(os.path.join(ROOT, "说明.md"), os.path.join(ROOT, "交付成品", "说明.md"))
print("shots saved:")
for f in sorted(os.listdir(SHOT_DIR)):
    print(" ", f, os.path.getsize(os.path.join(SHOT_DIR, f)))