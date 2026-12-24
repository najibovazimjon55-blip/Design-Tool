"""Собирает сайт в один файл design-tool.html: python3 build.py"""
import base64, pathlib, re
root = pathlib.Path(__file__).parent
read = lambda p: (root / p).read_text(encoding="utf-8")
html = read("index.html")
font = lambda m: "url(data:font/woff2;base64," + base64.b64encode((root / "fonts" / m[1]).read_bytes()).decode() + ")"
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: "<style>\n" + re.sub(r"url\(\.\./fonts/([^)]+)\)", font, read(m[1])) + "</style>", html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: "<script>\n" + read(m[1]).replace("</script", "<\\/script") + "</script>", html)
(root / "design-tool.html").write_text(html, encoding="utf-8")
