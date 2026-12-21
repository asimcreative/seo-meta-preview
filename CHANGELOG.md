# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## 1.1.0 - 2026-12-21

### Fixed

- A page URL typed with a port but no scheme, such as `example.com:8080/blog` or `localhost:3000`, is now read as an https URL instead of being rejected as invalid.
- An X handle pasted as a profile address without the scheme (`x.com/name`, as browsers show it) or from the mobile site (`mobile.twitter.com/name`) was rejected as invalid and left out of the snippet.

### Added

- A warning when the page URL has tracking parameters (`utm_*`, `gclid`, `fbclid`, `msclkid` and similar) or a `#fragment`. Such an address is easy to paste from an ad or a shared link and would end up in the canonical link and `og:url`.

## 1.0.2 - 2026-12-17

### Fixed

- The preview cards and the FAQ no longer leave an empty slot in their last row. Both grids now pick 1, 2 or 3 columns with container queries, and the cards in a last row that is not full stretch to fill it (for the previews: Google mobile goes full width in the 2-column layout, and X and WhatsApp share the last row in the 3-column layout).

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
