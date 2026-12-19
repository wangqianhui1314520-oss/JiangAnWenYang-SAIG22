# -*- coding: utf-8 -*-
"""把多文件静态站点打包为单文件自包含 HTML（用于发布 / 离线单文件交付）。"""
import os, re

ROOT = r"D:\Vibe coding\SAIG\赛道4\22\22-江岸纹样工坊"
APP = os.path.join(ROOT, "app")
OUT_DIR = os.path.join(ROOT, "发布版")
os.makedirs(OUT_DIR, exist_ok=True)
OUT_FILE = os.path.join(OUT_DIR, "江岸纹样工坊-老街文创图案设计助手.html")

MODULES = ["core", "color", "motifs", "themes", "specs", "patterns", "export", "app"]
PATHS = {
    "core": "js/engine/core.js",
    "color": "js/engine/color.js",
    "motifs": "js/engine/motifs.js",
    "themes": "js/engine/themes.js",
    "specs": "js/engine/specs.js",
    "patterns": "js/engine/patterns.js",
    "export": "js/export.js",
    "app": "js/app.js",
}

def convert_imports(code):
    def repl(m):
        names = m.group(1).strip()
        path = m.group(2)
        mod = os.path.basename(path).replace(".js", "")
        items = []
        for it in [x.strip() for x in names.split(",") if x.strip()]:
            if " as " in it:
                a, b = [x.strip() for x in it.split(" as ")]
                items.append(f"{a}: {b}")
            else:
                items.append(it)
        return f"const {{ {', '.join(items)} }} = __req('{mod}');"
    return re.sub(r"import\s*\{([\s\S]*?)\}\s*from\s*['\"]([^'\"]+)['\"];?", repl, code)

def convert_exports(code):
    names = []
    names += re.findall(r"^export\s+(?:async\s+)?function\s+([A-Za-z0-9_$]+)", code, re.M)
    names += re.findall(r"^export\s+const\s+([A-Za-z0-9_$]+)", code, re.M)
    code = re.sub(r"^export\s+(?=(?:async\s+)?function\s|const\s)", "", code, flags=re.M)
    return code, names

parts = []
for mid in MODULES:
    src = open(os.path.join(APP, PATHS[mid]), "r", encoding="utf-8").read()
    src = convert_imports(src)
    src, names = convert_exports(src)
    # 防止源码里出现 </script> 截断内联脚本
    src = src.replace("</script", "<\\/script")
    ret = ", ".join(names)
    parts.append(f"__mods['{mid}'] = function() {{\n{src}\nreturn {{ {ret} }};\n}};")

bundle = """(function(){
'use strict';
const __mods = {}, __cache = {};
function __req(id) {
  if (__cache[id]) return __cache[id];
  if (!__mods[id]) throw new Error('module missing: ' + id);
  const exp = __mods[id]();
  __cache[id] = exp;
  return exp;
}
""" + "\n".join(parts) + "\n__req('app');\n})();"

html = open(os.path.join(APP, "index.html"), "r", encoding="utf-8").read()
css = open(os.path.join(APP, "css/style.css"), "r", encoding="utf-8").read()

html = html.replace('<link rel="stylesheet" href="css/style.css">', "<style>\n" + css + "\n</style>")
for tag in [
    '<script defer src="vendor/jspdf.umd.min.js"></script>',
    '<script defer src="vendor/svg2pdf.umd.min.js"></script>',
    '<script defer src="vendor/jszip.min.js"></script>',
    '<script type="module" src="js/app.js"></script>',
]:
    assert tag in html, tag
    html = html.replace(tag, "")

def inline_js(path):
    s = open(os.path.join(APP, path), "r", encoding="utf-8").read()
    return s.replace("</script", "<\\/script")

vendor_js = "\n".join(f"<script>\n{inline_js(p)}\n</script>" for p in [
    "vendor/jspdf.umd.min.js", "vendor/svg2pdf.umd.min.js", "vendor/jszip.min.js",
])
scripts = vendor_js + "\n<script>\n" + bundle.replace("</script", "<\\/script") + "\n</script>\n</body>"
assert "</body>" in html
html = html.replace("</body>", scripts, 1)

with open(OUT_FILE, "w", encoding="utf-8", newline="\n") as f:
    f.write(html)
print("written:", OUT_FILE)
print("size KB:", round(os.path.getsize(OUT_FILE) / 1024, 1))