# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## 1.0.1 - 2026-12-16

### Security

- A page URL with a `javascript:` or `data:` scheme now shows its own warning and is left out of the canonical link and `og:url` in the copied snippet. The check is case-insensitive and ignores leading spaces and control characters and any tabs or new lines, as browsers do, so `  JavaScript:` and `java<tab>script:` are caught too.

## 1.0.0 - 2026-12-16

### Added

- Google search result previews for desktop and mobile with pixel-width truncation estimates.
- Facebook, LinkedIn, X and WhatsApp link previews.
- Character and pixel counters for the title and description with guideline ranges.
- Checks for missing or malformed tags and an image size report.
- Local image picker using FileReader; files are never uploaded.
- Copy-ready `<head>` snippet with title, meta description, canonical, Open Graph and X card tags, all HTML-escaped.
- Shareable state in the URL hash.
- Dark and light themes, keyboard support, live announcements and reduced-motion support.
- Unit tests for all logic modules using `node:test`.
