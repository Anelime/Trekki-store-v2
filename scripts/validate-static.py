"""Check exported pages and their local dependencies without a browser runtime."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re

root = Path(__file__).resolve().parents[1] / "dist"
errors = []


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.refs = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id" and value:
                self.ids.append(value)
            if key in {"href", "src", "poster"} and value:
                self.refs.append(value)
            if key == "srcset" and value:
                self.refs.extend(item.strip().split()[0] for item in value.split(","))
            if key.startswith("on"):
                errors.append(f"Inline handler: {key}")


pages = {}
for path in root.glob("*.html"):
    html = path.read_text()
    page = Page()
    page.feed(html)
    pages[path.name] = page
    errors.extend(f"{path.name}: duplicate id {key}" for key, count in Counter(page.ids).items() if count > 1)
    if 'id="app"' in html or '<main id="main">' not in html or '<h1' not in html:
        errors.append(f"{path.name}: missing full static content")
for name, page in pages.items():
    for ref in page.refs:
        url = urlsplit(ref)
        if url.scheme or url.netloc:
            continue
        target = unquote(url.path) or name
        if not (root / target).exists():
            errors.append(f"{name}: missing file {ref}")
        if url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
            errors.append(f"{name}: missing anchor {ref}")
for path in (root / "css").glob("*.css"):
    for ref in re.findall(r'url\(["\']?([^\)"\']+)', path.read_text()):
        if not urlsplit(ref).scheme and not (path.parent / ref).exists():
            errors.append(f"{path.name}: missing CSS asset {ref}")
if len(pages) != 11:
    errors.append(f"Expected 11 pages, got {len(pages)}")
if errors:
    raise SystemExit("\n".join(errors))
print("Static validation OK: 11 complete pages, local files, anchors, CSS assets and unique IDs")
