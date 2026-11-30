#!/usr/bin/env python3
"""Gera dist/index.html: o jogo inteiro em UM arquivo (CSS, JS e favicon embutidos).

Uso:  python3 tools/build.py
Útil para publicar subindo só um arquivo (ex.: pelo celular, no GitHub).
"""
import base64, json, re, pathlib

raiz = pathlib.Path(__file__).resolve().parent.parent
html = (raiz / "index.html").read_text(encoding="utf8")

# Versão nos links de CSS/JS (?v=1.18): o GitHub Pages guarda cada arquivo em cache por ~10 min,
# e sem isso o navegador pode misturar arquivos de versões diferentes depois de uma atualização.
versao = re.search(r'id="version-badge-btn"[^>]*>v ([0-9.]+)<', html).group(1)
html = re.sub(r'(<script src="(?:js/[^"?]+))(?:\?v=[^"]*)?(" defer></script>)', rf'\1?v={versao}\2', html)
html = re.sub(r'(<link rel="stylesheet" href="css/style\.css)(?:\?v=[^"]*)?(">)', rf'\1?v={versao}\2', html)
(raiz / "index.html").write_text(html, encoding="utf8")

# CSS
css = (raiz / "css" / "style.css").read_text(encoding="utf8")
html = re.sub(r'<link rel="stylesheet" href="css/style\.css(?:\?v=[^"]*)?">', lambda m: f"<style>\n{css}</style>", html)

# favicon
fav = base64.b64encode((raiz / "img" / "favicon.png").read_bytes()).decode()
html = html.replace('href="img/favicon.png"', f'href="data:image/png;base64,{fav}"')

# JS (na mesma ordem das tags <script src>)
srcs = re.findall(r'<script src="([^"]+)" defer></script>\n?', html)
js = "\n".join((raiz / s.split("?")[0]).read_text(encoding="utf8") for s in srcs)
html = re.sub(r'(?:[ \t]*<script src="[^"]+" defer></script>\n?)+', "", html)
recon = (raiz / "reconstrucao" / "index.html").read_text(encoding="utf8")
i18n = (raiz / "reconstrucao" / "i18n.js").read_text(encoding="utf8")
recon = recon.replace("<!--I18N-->", "<script>\n" + i18n + "\n</script>")
recon_js = json.dumps(recon, ensure_ascii=False).replace("</", "<\\/")
js = js.replace('"__RECONSTRUCAO__"', recon_js)
html = html.replace("</body>", f"<script>\n{js}\n</script>\n</body>")

saida = raiz / "dist" / "index.html"
saida.parent.mkdir(exist_ok=True)
saida.write_text(html, encoding="utf8")
print(f"{saida} gerado ({saida.stat().st_size/1024:.0f} KB, {len(srcs)} scripts)")
