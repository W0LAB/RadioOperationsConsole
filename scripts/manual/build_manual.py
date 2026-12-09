#!/usr/bin/env python3
"""Build the printable user manual (PDF) from the user guide in docs/guide/.

The Markdown guide is the only source: this lays it out as a book, with a
cover, a contents page with page numbers, one numbered chapter per guide page
(in the order and parts of docs/guide/README.md's contents list), and page
numbers on cross-references. Nothing here needs editing when the guide
changes; a new page only has to be listed in the guide's contents.

    pip install -r scripts/manual/requirements.txt
    python scripts/manual/build_manual.py            # US Letter
    python scripts/manual/build_manual.py --paper a4

Writes dist-manual/Radio-Operations-Console-User-Manual.pdf (or -A4.pdf). The
name has no version (the cover has it) so the README can link to the latest
release's copy at a fixed address.
"""

from __future__ import annotations

import argparse
import datetime
import html
import json
import re
from pathlib import Path

import markdown
from weasyprint import CSS, HTML
from weasyprint.text.fonts import FontConfiguration

ROOT = Path(__file__).resolve().parents[2]
GUIDE = ROOT / "docs" / "guide"
HERE = Path(__file__).resolve().parent
FONTS = ROOT / "node_modules" / "@fontsource" / "atkinson-hyperlegible" / "files"
OUT_DIR = ROOT / "dist-manual"
TITLE = "Radio Operations Console"
REPO = "https://github.com/W0LAB/RadioOperationsConsole"


def contents(index: str) -> list[tuple[str, list[str]]]:
    """The parts and their pages, from the guide's "## Contents" list."""
    section = index.split("## Contents", 1)[1].split("\n## ", 1)[0]
    parts: list[tuple[str, list[str]]] = []
    for line in section.splitlines():
        if m := re.fullmatch(r"\*\*(.+)\*\*", line.strip()):
            parts.append((m.group(1), []))
        elif m := re.match(r"- \[[^\]]+\]\(([^)#]+\.md)\)", line.strip()):
            parts[-1][1].append(m.group(1))
    return parts


def section_of(text: str, heading: str) -> str:
    """The body of `## heading`, up to the next heading or rule."""
    body = text.split(f"## {heading}", 1)[1]
    return re.split(r"\n(?:## |---)", body, maxsplit=1)[0]


def slug(page: str) -> str:
    return page.removesuffix(".md")


def to_html(md: str, page: str) -> str:
    """One page's Markdown as HTML, with ids and links made book-wide."""
    out = markdown.markdown(md, extensions=["tables", "toc", "sane_lists"])
    prefix = slug(page)
    out = re.sub(r' id="([^"]+)"', lambda m: f' id="{prefix}--{m.group(1)}"', out)

    def link(m: re.Match[str]) -> str:
        href = m.group(1)
        if href.startswith(("http:", "https:", "mailto:")):
            return f'<a class="ext" href="{href}"'
        if href.startswith("#"):
            return f'<a class="xref" href="#{prefix}--{href[1:]}"'
        target, _, anchor = href.partition("#")
        if target.endswith(".md") and "/" not in target:
            dest = f"{slug(target)}--{anchor}" if anchor else slug(target)
            return f'<a class="xref" href="#{dest}"'
        # Anything else (the repo's own files) means nothing on paper.
        return '<a class="plain"'

    out = re.sub(r'<a href="([^"]+)"', link, out)
    # Images are relative to the guide folder; WeasyPrint wants them absolute.
    out = re.sub(
        r'<img alt="([^"]*)" src="([^"]+)"',
        lambda m: f'<figure><img alt="{m.group(1)}" src="{(GUIDE / m.group(2)).resolve().as_uri()}"',
        out,
    )
    out = re.sub(r'(<figure><img [^>]+>)', lambda m: m.group(1) + "</figure>", out)
    # A figure can't sit inside a paragraph.
    out = re.sub(r"<p>(<figure>.*?</figure>)</p>", r"\1", out)
    out = re.sub(
        r'<figure><img alt="([^"]*)"([^>]*)></figure>',
        r'<figure><img alt="\1"\2><figcaption>\1</figcaption></figure>',
        out,
    )
    return out


def chapter(page: str, number: int, part: str | None) -> tuple[str, str, list[tuple[str, str]]]:
    """A guide page as a chapter: its title, its HTML and its sections."""
    md = (GUIDE / page).read_text(encoding="utf-8")
    title = re.search(r"^# (.+)$", md, re.M).group(1)
    md = re.sub(r"^# .+\n", "", md, count=1, flags=re.M)
    md = re.sub(r"^\[← User guide\]\(README\.md\)\n", "", md, flags=re.M)
    body = to_html(md, page)
    sections = re.findall(r'<h2 id="([^"]+)">(.+?)</h2>', body)
    part_label = f'<p class="part">{html.escape(part)}</p>' if part else ""
    head = (
        f'<section class="chapter" id="{slug(page)}" data-title="{html.escape(title)}">{part_label}'
        f'<h1><span class="num">{number}</span>{html.escape(title)}</h1>'
    )
    return title, head + body + "</section>", sections


def fonts_css() -> str:
    """Atkinson Hyperlegible (the app's own font), when node_modules has it."""
    if not FONTS.is_dir():
        return ""
    rules = []
    for weight in (400, 700):
        for style in ("normal", "italic"):
            f = FONTS / f"atkinson-hyperlegible-latin-{weight}-{style}.woff"
            if f.exists():
                rules.append(
                    f"@font-face {{ font-family: 'Atkinson Hyperlegible'; font-weight: {weight};"
                    f" font-style: {style}; src: url('{f.as_uri()}'); }}"
                )
    return "\n".join(rules)


def build(paper: str) -> Path:
    version = json.loads((ROOT / "package.json").read_text())["version"]
    index = (GUIDE / "README.md").read_text(encoding="utf-8")

    chapters, toc = [], []
    number = 0
    for part, pages in contents(index):
        toc.append(f'<li class="toc-part">{html.escape(part)}</li>')
        for i, page in enumerate(pages):
            number += 1
            title, body, sections = chapter(page, number, part if i == 0 else None)
            chapters.append(body)
            subs = "".join(
                f'<li><a href="#{sid}">{text}</a></li>' for sid, text in sections
            )
            toc.append(
                f'<li class="toc-chapter"><a href="#{slug(page)}">'
                f'<span class="num">{number}</span>{html.escape(title)}</a>'
                f"<ul>{subs}</ul></li>"
            )

    intro = to_html(
        index.split("## Contents", 1)[0].split("\n", 1)[1]
        + "\n## The tabs at a glance\n"
        + section_of(index, "The tabs at a glance"),
        "README.md",
    )
    today = datetime.date.today().strftime("%B %Y").replace(" 0", " ")

    doc = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>{TITLE} User Manual</title>
<meta name="author" content="{TITLE} contributors">
<meta name="description" content="User manual for {TITLE} {version}">
</head><body>
<section class="cover">
  <p class="cover-kicker">User Manual</p>
  <h1 class="cover-title">{TITLE}</h1>
  <p class="cover-sub">Nets, emergency communications and SKYWARN, on or off the grid</p>
  <p class="cover-version">Version {version} · {today}</p>
  <p class="cover-url">{REPO}</p>
</section>
<section class="toc">
  <h1>Contents</h1>
  <ul>
    <li class="toc-chapter"><a href="#about"><span class="num"></span>About this manual</a><ul></ul></li>
    {''.join(toc)}
  </ul>
</section>
<section class="chapter about" id="about" data-title="About this manual">
  <h1><span class="num"></span>About this manual</h1>
  {intro}
  <p class="note">This manual is made from the user guide in the app's repository
  and describes version {version}. The latest copy is always on the releases page:
  <a class="plain" href="{REPO}/releases/latest">{REPO}/releases/latest</a></p>
</section>
{''.join(chapters)}
</body></html>"""

    # A cross-reference to nowhere would print as a blank page number.
    ids = set(re.findall(r' id="([^"]+)"', doc))
    missing = sorted({h for h in re.findall(r'href="#([^"]+)"', doc)} - ids)
    if missing:
        raise SystemExit(f"Links to sections that don't exist: {', '.join(missing)}")

    css = (HERE / "manual.css").read_text(encoding="utf-8")
    css = css.replace("__PAPER__", "A4" if paper == "a4" else "letter")
    css = css.replace("__FOOTER__", f"{TITLE} {version}")

    OUT_DIR.mkdir(exist_ok=True)
    suffix = "-A4" if paper == "a4" else ""
    out = OUT_DIR / f"Radio-Operations-Console-User-Manual{suffix}.pdf"
    # @font-face rules only load through a FontConfiguration.
    fonts = FontConfiguration()
    HTML(string=doc, base_url=str(GUIDE)).write_pdf(
        out, stylesheets=[CSS(string=fonts_css() + css, font_config=fonts)], font_config=fonts
    )
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.split("\n", 1)[0])
    ap.add_argument("--paper", choices=["letter", "a4"], default="letter")
    print(build(ap.parse_args().paper))
