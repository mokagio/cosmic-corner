#!/usr/bin/env python3
"""Inline one page of the site into dist/ for publishing as a Claude Artifact.

    ./build.py issues/the-big-bang-was-it-real.html

Artifacts are served under a CSP that admits stylesheets only from a short
allowlist and images from nowhere but the page itself, so the stylesheet and
every image have to travel inside the file. The publish wrapper supplies the
document skeleton, hence no doctype/html/head/body tags in the output.

Cross-page links do not resolve inside an artifact; only a single article page
is worth publishing this way.
"""

import base64
import mimetypes
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).parent
DIST = ROOT / "dist"


def stylesheet_href(html):
    return re.search(r'<link rel="stylesheet" href="((?!https)[^"]+)"', html).group(1)


def inline_css_urls(css, resolve):
    return re.sub(r'url\("([^"]+)"\)', lambda m: f'url("{resolve(m.group(1))}")', css)


def render(html, css, read_script, resolve_src):
    body = re.search(r"<body>(.*)</body>", html, re.S).group(1)
    # The picker's script has to travel inside the file too.
    body = re.sub(
        r'<script src="([^"]+)"></script>',
        lambda m: "<script>\n" + read_script(m.group(1)) + "\n</script>",
        body,
    )
    body = re.sub(
        r'src="((?!data:|https?:)[^"]+)"',
        lambda m: f'src="{resolve_src(m.group(1))}"',
        body,
    )
    title = re.search(r"<title>(.*?)</title>", html, re.S).group(1)
    fonts = re.search(r'<link rel="stylesheet" href="https://fonts\.googleapis[^>]*>', html).group(0)
    return f"<title>{title}</title>\n{fonts}\n<style>\n{css}\n</style>\n{body}"


def data_uri(path):
    kind = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    return f"data:{kind};base64," + base64.b64encode(path.read_bytes()).decode()


def main(argv):
    page = pathlib.Path(argv[1] if len(argv) > 1 else "index.html")
    page_dir = (ROOT / page).parent
    html = (ROOT / page).read_text()

    css_path = page_dir.joinpath(stylesheet_href(html)).resolve()
    # url(...) in the stylesheet resolves against the stylesheet; src=... against the page.
    css = inline_css_urls(css_path.read_text(), lambda ref: data_uri((css_path.parent / ref).resolve()))

    out_html = render(
        html,
        css,
        read_script=lambda src: (page_dir / src).resolve().read_text(),
        resolve_src=lambda src: data_uri((page_dir / src).resolve()),
    )

    DIST.mkdir(exist_ok=True)
    out = DIST / (page.stem + ".html")
    out.write_text(out_html)
    print(f"{out.relative_to(ROOT)} — {out.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main(sys.argv)
