# -*- coding: utf-8 -*-
from playwright.sync_api import sync_playwright
f = r"D:/Vibe coding/SAIG/赛道4/22/22-江岸纹样工坊/发布版/江岸纹样工坊-老街文创图案设计助手.html"
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    page = b.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1.5)
    page.goto("file:///" + f, wait_until="load")
    page.wait_for_timeout(900)
    page.evaluate("document.querySelector('#toast').classList.remove('show')")
    page.screenshot(path=r"D:/Vibe coding/SAIG/赛道4/22/22-江岸纹样工坊/tools/_1280.png")
    print("scheme cards:", page.locator(".scheme-card").count(), "preflight:", page.locator(".pf-item").count())
    b.close()