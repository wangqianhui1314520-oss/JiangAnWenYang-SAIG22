# -*- coding: utf-8 -*-
import os, threading, functools, http.server, socketserver, time, zipfile

ROOT = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊"
APP_DIR = os.path.join(ROOT, "app")
TMP = os.path.join(ROOT, "tools", "_smoke")
os.makedirs(TMP, exist_ok=True)
PORT = 8128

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

    # help modal
    page.locator("#btnHelp").click()
    page.wait_for_timeout(300)
    print("help visible:", page.locator("#helpModal:not(.hidden)").count() == 1)
    page.locator("#helpClose").click()

    # full zip export
    with page.expect_download(timeout=120000) as dl:
        page.locator("#btnZip").click()
    zpath = os.path.join(TMP, "full.zip")
    dl.value.save_as(zpath)
    print("zip:", dl.value.suggested_filename, os.path.getsize(zpath), "bytes")
    with zipfile.ZipFile(zpath) as z:
        names = z.namelist()
        print("zip entries:", len(names))
        print("sample:", names[:3])
        print("has csv/md:", any(n.endswith("素材来源表.csv") for n in names), any(n.endswith("素材来源表.md") for n in names))

    page.wait_for_timeout(400)
    print("records after zip:", page.evaluate("window.__jiangAn.state.records.length"))
    print("preflight:", page.locator("#preflightSummary").inner_text())

    # csv download
    with page.expect_download(timeout=30000) as dl2:
        page.locator("#btnCsv").click()
    cpath = os.path.join(TMP, "source.csv")
    dl2.value.save_as(cpath)
    print("csv:", dl2.value.suggested_filename, os.path.getsize(cpath), "bytes")
    with open(cpath, "r", encoding="utf-8-sig") as f:
        lines = f.readlines()
    print("csv lines:", len(lines))
    print("errors:", errs)
    b.close()