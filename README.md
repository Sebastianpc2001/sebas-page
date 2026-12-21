# sebas-page

Minimal personal website inspired by https://dhrumil.ca/.

## Goal
Create a clean, static personal site in plain HTML/CSS/JS with a similar minimalist feel:
- short intro
- current focus
- writing/projects links
- location/time footer detail
- fast, simple, easy to host on GitHub Pages

## Project plan

### Phase 1
- Create a static one-page site in HTML/CSS/JS
- Replicate the minimalist structure and spacing, without copying content
- Make it easy to customize

### Phase 2
- Add secondary pages for notes/projects/books/photos if wanted
- Improve typography and responsive spacing
- Add Open Graph metadata and favicon

### Phase 3
- Deploy to GitHub Pages
- Connect custom domain later if desired

## Stack
- HTML
- CSS
- Vanilla JavaScript

## Local preview
Open `index.html` directly or serve with any static server.

## Publish an essay

[Upload a Markdown file](https://github.com/Sebastianpc2001/sebas-page/upload/main/writing/posts) or [write one in GitHub](https://github.com/Sebastianpc2001/sebas-page/new/main/writing/posts). Choose a filename like `what-cells-remember.md`. Its name becomes the permanent URL at `/writing/what-cells-remember/`.

```markdown
Title: What cells remember
Date: 2026-12-21

The opening paragraph goes here.
```

The title is required. Omit the date for an undated note. To link an X discussion, add a line beginning with `Thread: ` followed by the full X status URL before the blank line. Use Markdown for links, headings and images. Commit to main to publish. GitHub Actions rebuilds the archive and Cloudflare Pages deploys it. Edit the same file for revisions, or delete it to remove the essay.

For a local preview, install `Markdown==3.8.2` in a Python virtual environment, run `python scripts/build_writing.py`, then serve the repository with `python -m http.server`.
