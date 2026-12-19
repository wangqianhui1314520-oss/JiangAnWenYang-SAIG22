# -*- coding: utf-8 -*-
import os, time
from playwright.sync_api import sync_playwright

ROOT = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊"
F = os.path.join(ROOT, "发布版", "江岸纹样工坊-老街文创图案设计助手.html")
url = "file:///" + F.replace("\\", "/")

with sync_playwright() as p:
    b = p.chromium.launch(headless=True)
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
    page = ctx.new_page()
    logs = []
    page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}"))
    page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
    page.goto(url, wait_until="load")
    page.wait_for_timeout(1200)
    print("title:", page.title())
    print("scheme cards:", page.locator(".scheme-card").count())
    print("has app api:", page.evaluate("!!window.__jiangAn"))
    page.locator('.scheme-card[data-scheme="badge"]').click()
    page.locator('.product-tab[data-product="magnet"]').click()
    page.wait_for_timeout(300)
    with page.expect_download(timeout=60000) as dl:
        page.locator("#btnSvg").click()
    out = os.path.join(ROOT, "tools", "_smoke", "bundle_export.svg")
    dl.value.save_as(out)
    print("download:", dl.value.suggested_filename, os.path.getsize(out))
    res = page.evaluate("""async () => {
      const t0 = performance.now();
      const r = await window.__jiangAn.buildAllBase64();
      return { count: r.count, ms: Math.round(performance.now() - t0), totalB64: r.files.reduce((a, f) => a + f.b64.length, 0) };
    }""")
    print("buildAll:", res)
    print("logs:", logs[:10])
    b.close()