from __future__ import annotations

import html
from urllib.parse import urlencode
import re
from dataclasses import dataclass
from datetime import date, datetime
from pathlib import Path
from typing import List, Optional

import markdown as md

SITE_NAME = "Sebastian Peñaherrera"
SITE_ORIGIN = "https://sebastianpenaherrera.com"

ROOT = Path(__file__).resolve().parents[1]
WRITING_DIR = ROOT / "writing"
POSTS_DIR = WRITING_DIR / "posts"
OUTPUT_INDEX = WRITING_DIR / "index.html"
WRITING_CSS = "/writing/writing.css"
SITE_CSS = "/styles.css"
OG_IMAGE = "/og-image.png"

TITLE_RE = re.compile(r"^Title:\s*(.+?)\s*$")
DATE_RE = re.compile(r"^Date:\s*(\d{4}-\d{2}-\d{2})\s*$")
THREAD_RE = re.compile(r"^Thread:\s*(https://x\.com/[A-Za-z0-9_]{1,15}/status/\d+)\s*$")
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


@dataclass(frozen=True)
class Post:
    slug: str
    title: str
    body_markdown: str
    body_html: str
    published: Optional[date]
    thread_url: Optional[str]


def fail(message: str) -> None:
    raise SystemExit(f"build_writing.py: {message}")


def safe_slug_from_filename(path: Path) -> str:
    slug = path.stem
    if slug == "posts" or not SLUG_RE.fullmatch(slug):
        fail(f"invalid slug filename '{path.name}' (expected safe lowercase kebab-case)")
    return slug


def parse_post(path: Path) -> Post:
    raw = path.read_text(encoding="utf-8")
    lines = raw.splitlines()

    if len(lines) < 2:
        fail(f"{path}: missing metadata/header")

    m_title = TITLE_RE.match(lines[0])
    if not m_title:
        fail(f"{path}: first line must be 'Title: ...'")

    title = m_title.group(1).strip()
    if not title:
        fail(f"{path}: empty title")

    idx = 1
    published: Optional[date] = None
    thread_url: Optional[str] = None

    if idx < len(lines) and lines[idx].strip():
        m_date = DATE_RE.match(lines[idx])
        if m_date:
            try:
                published = datetime.strptime(m_date.group(1), "%Y-%m-%d").date()
            except ValueError:
                fail(f"{path}: invalid Date value")
            idx += 1

    if idx < len(lines) and lines[idx].strip():
        m_thread = THREAD_RE.match(lines[idx])
        if m_thread:
            thread_url = m_thread.group(1)
            idx += 1

    if idx >= len(lines) or lines[idx].strip() != "":
        fail(f"{path}: expected blank line after metadata")
    idx += 1

    body_markdown = "\n".join(lines[idx:]).strip()
    if not body_markdown:
        fail(f"{path}: missing post body")

    body_html = md.markdown(
        body_markdown,
        extensions=["extra", "sane_lists"],
        output_format="html5",
    )

    return Post(
        slug=safe_slug_from_filename(path),
        title=title,
        body_markdown=body_markdown,
        body_html=body_html,
        published=published,
        thread_url=thread_url,
    )


def escape_attr(value: str) -> str:
    return html.escape(value, quote=True)


def page_url(slug: str) -> str:
    return f"{SITE_ORIGIN}/writing/{slug}/"


def escape_text(value: str) -> str:
    return html.escape(value, quote=False)


def render_head(title: str, description: str, canonical: str) -> str:
    etitle = escape_attr(title)
    edesc = escape_attr(description)
    ecanon = escape_attr(canonical)
    return f"""<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{etitle}</title>
  <meta name="description" content="{edesc}">
  <link rel="canonical" href="{ecanon}">
  <meta property="og:type" content="{'website' if canonical.endswith('/writing/') else 'article'}">
  <meta property="og:title" content="{etitle}">
  <meta property="og:description" content="{edesc}">
  <meta property="og:url" content="{ecanon}">
  <meta property="og:image" content="{escape_attr(SITE_ORIGIN + OG_IMAGE)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{etitle}">
  <meta name="twitter:description" content="{edesc}">
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:wght@400;500;600&amp;family=Source+Sans+3:wght@400;500;600&amp;display=swap">
  <link rel="stylesheet" href="{SITE_CSS}">
  <link rel="stylesheet" href="{WRITING_CSS}">
</head>"""


def render_nav(show_back: bool, home_href: str = "/") -> str:
    items = [f'<a href="{escape_attr(home_href)}">{SITE_NAME}</a>']
    if show_back:
        items.append('<a href="/writing/">Writing</a>')
    return "<nav>\n    " + " | ".join(items) + "\n  </nav>"


def render_post_page(post: Post) -> str:
    canonical = page_url(post.slug)
    description = " ".join(post.body_markdown.split())[:200]
    date_html = ""
    if post.published:
        iso = post.published.isoformat()
        date_html = f'<p><time datetime="{iso}">{iso}</time></p>'
    thread_html = ""
    if post.thread_url:
        thread_html = f'<p><a href="{escape_attr(post.thread_url)}" rel="noopener noreferrer">Read thread on X</a></p>'
    share_url = "https://twitter.com/intent/tweet?" + urlencode({"text": post.title, "url": canonical})
    body = f"""<!doctype html>
<html lang="en">
{render_head(post.title, description, canonical)}
<body class="writing-page">
  <main>
    {render_nav(show_back=True)}
    <article>
      <header>
        <h1>{escape_text(post.title)}</h1>
{date_html}
{thread_html}
      </header>
      <div class="prose">
        {post.body_html}
      </div>
      <footer>
        <nav>
          <a href="{escape_attr(share_url)}" rel="noopener noreferrer">Share on X ↗</a>
        </nav>
      </footer>
    </article>
  </main>
</body>
</html>
"""
    return body


def render_index(posts: List[Post]) -> str:
    canonical = f"{SITE_ORIGIN}/writing/"
    description = f"{SITE_NAME} writing archive"
    items = []
    if posts:
        for post in posts:
            item_date = f" <time datetime=\"{post.published.isoformat()}\">{post.published.isoformat()}</time>" if post.published else ""
            items.append(
                f'<li><a href="/writing/{escape_attr(post.slug)}/">{escape_text(post.title)}</a>{item_date}</li>'
            )
        list_html = "\n      ".join(items)
    else:
        list_html = "<li>Archive empty.</li>"
    return f"""<!doctype html>
<html lang="en">
{render_head(f"{SITE_NAME} Writing", description, canonical)}
<body class="writing-page">
  <main>
    {render_nav(show_back=False)}
    <h1>Writing</h1>
    <ul>
      {list_html}
    </ul>
  </main>
</body>
</html>
"""


def write_file(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def clean_stale_generated_dirs(valid_slugs: set[str]) -> None:
    if not WRITING_DIR.exists():
        return
    for child in WRITING_DIR.iterdir():
        if child.is_dir() and child.name != "posts":
            marker = child / ".generated-by-build_writing"
            if marker.exists() and child.name not in valid_slugs:
                (child / "index.html").unlink(missing_ok=True)
                marker.unlink()
                if not any(child.iterdir()):
                    child.rmdir()


def main() -> None:
    posts = [parse_post(path) for path in sorted(POSTS_DIR.glob("*.md"))]
    posts_sorted = sorted(posts, key=lambda post: post.published or date.min, reverse=True)
    for post in posts:
        target = WRITING_DIR / post.slug / "index.html"
        if target.exists() and not (target.parent / ".generated-by-build_writing").is_file():
            fail(f"existing page at {target}")

    valid_slugs = {p.slug for p in posts_sorted}
    clean_stale_generated_dirs(valid_slugs)

    write_file(OUTPUT_INDEX, render_index(posts_sorted))
    for post in posts_sorted:
        out_dir = WRITING_DIR / post.slug
        write_file(out_dir / "index.html", render_post_page(post))
        write_file(out_dir / ".generated-by-build_writing", "generated\n")




if __name__ == "__main__":
    main()
