# -*- coding: utf-8 -*-
"""江岸纹样工坊 · 本地服务（静态站点 + AI 生图代理）

用法：py tools/ai_proxy.py    （或双击根目录的 启动.cmd）
  http://127.0.0.1:8123/index.html    → app/ 静态站点
  GET  /api/ai/status                 → 是否已配置生图密钥
  POST /api/ai/image  {"prompt": …}   → 调 https://llm.markyin.com/v1/images/generations
                                        （模型 qwen-image-3.0-pro），下载图片后以 data URL 返回
密钥读取顺序：环境变量 SAIG_API_KEY / IMAGE_API_KEY → tools/ai.env
"""
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
APP = os.path.join(ROOT, "app")
HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "8123"))
BASE = os.environ.get("IMAGE_BASE_URL", "https://llm.markyin.com/v1").rstrip("/")
MODEL = os.environ.get("IMAGE_MODEL", "qwen-image-3.0-pro")
TIMEOUT = int(os.environ.get("IMAGE_TIMEOUT_MS", "180000"))


def load_key():
    for name in ("SAIG_API_KEY", "IMAGE_API_KEY"):
        v = (os.environ.get(name) or "").strip()
        if v:
            return v
    env_file = os.path.join(HERE, "ai.env")
    if os.path.exists(env_file):
        for line in open(env_file, encoding="utf-8"):
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() in ("SAIG_API_KEY", "IMAGE_API_KEY") and v.strip():
                return v.strip()
    return ""


def call_image_api(prompt, key):
    """调上游生图接口并下载图片，返回 (bytes, mime, ms)。"""
    t0 = time.time()
    body = json.dumps(
        {"model": MODEL, "prompt": prompt, "n": 1, "stream": False, "response_format": "url"},
        ensure_ascii=False,
    ).encode("utf-8")
    req = urllib.request.Request(
        BASE + "/images/generations",
        data=body,
        headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        data = json.loads(r.read().decode("utf-8"))
    item = (data.get("data") or [{}])[0]
    url = item.get("url")
    b64 = item.get("b64_json")
    mime = "image/png"
    if url:
        with urllib.request.urlopen(url, timeout=TIMEOUT) as ir:
            raw = ir.read()
            mime = ir.headers.get("Content-Type", "image/png") or "image/png"
    elif b64:
        raw = base64.b64decode(b64)
    else:
        raise RuntimeError("生图接口未返回 url 或 b64_json")
    return raw, mime, int((time.time() - t0) * 1000)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=APP, **kwargs)

    def log_message(self, fmt, *args):
        sys.stderr.write("[ai_proxy] %s - %s\n" % (self.address_string(), fmt % args))

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/ai/status":
            return self._json(
                200,
                {"ok": True, "configured": bool(load_key()), "model": MODEL, "base_url": BASE},
            )
        return super().do_GET()

    def do_POST(self):
        path = self.path.split("?")[0]
        if path != "/api/ai/image":
            return self._json(404, {"error": "接口不存在"})
        try:
            n = int(self.headers.get("Content-Length") or 0)
            payload = json.loads(self.rfile.read(n) or b"{}")
            prompt = str(payload.get("prompt") or "").strip()
            if not prompt:
                return self._json(400, {"error": "缺少 prompt"})
            key = load_key()
            if not key:
                return self._json(400, {"error": "未配置 SAIG_API_KEY：请在 tools/ai.env 或环境变量中设置"})
            raw, mime, ms = call_image_api(prompt, key)
            data_url = "data:%s;base64,%s" % (mime, base64.b64encode(raw).decode("ascii"))
            return self._json(
                200,
                {"ok": True, "image": data_url, "model": MODEL, "ms": ms, "bytes": len(raw)},
            )
        except urllib.error.HTTPError as e:
            detail = ""
            try:
                detail = e.read().decode("utf-8", "replace")[:300]
            except Exception:
                pass
            return self._json(502, {"error": "生图接口 HTTP %s %s" % (e.code, detail)})
        except Exception as e:  # noqa: BLE001
            return self._json(502, {"error": str(e)})


def main():
    os.chdir(APP)
    srv = ThreadingHTTPServer((HOST, PORT), Handler)
    print("江岸纹样工坊 · 本地服务已启动： http://%s:%s/index.html" % (HOST, PORT))
    print("AI 生图：%s（模型 %s）  密钥：%s" % (BASE, MODEL, "已配置" if load_key() else "未配置（见 tools/ai.env）"))
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()