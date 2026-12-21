# SEO & Social Preview: free SEO meta tag preview for Google and social link cards

SEO & Social Preview is a free, open-source SEO meta tag preview tool for web developers, SEOs and site owners that shows how a page could look in Google search results and as a Facebook, LinkedIn, X and WhatsApp link preview, then gives you the matching `<head>` tags. It is built by [Muhammad Asim Saleem](https://www.asimsaleem.dev) and runs entirely in your browser.

**Live tool:** https://asimcreative.github.io/seo-meta-preview/ · **Run locally:** `git clone https://github.com/asimcreative/seo-meta-preview.git && cd seo-meta-preview && npx serve .`

[![CI](https://github.com/asimcreative/seo-meta-preview/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/seo-meta-preview/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-00a67d.svg?style=flat-square)](LICENSE) [![No build step](https://img.shields.io/badge/build-none-00dca0.svg?style=flat-square)](#run-it-locally) [![Dependencies: none](https://img.shields.io/badge/dependencies-none-00a67d.svg?style=flat-square)](package.json)

**See your link before the world does.** Type a title, meta description, URL and image, check the character and pixel counters, and see the Google and social previews update as you type.

![Google desktop and mobile results, Facebook, LinkedIn and X cards for a sample page](assets/screenshot.png)

Nothing you type leaves the page. There is no server, no analytics and no cookies. The tool never fetches the page at your URL; it only previews what you enter. The one network request it can make is the image URL you type, which your browser loads (without a referrer) to draw the previews. An image picked from your device is read locally with `FileReader` and never uploaded.

## Features

- **Google result previews**, desktop and mobile, with the title and description cut where they would likely be truncated.
- **Facebook and LinkedIn link cards** with the image cropped to 1.91:1.
- **X (Twitter) card**: `summary_large_image` when there is an image, `summary` when there is not.
- **WhatsApp link preview** in a chat bubble.
- **Character and pixel counters** for the title and description, with good and warning ranges.
- **Checks** in plain English: missing title or description, relative image URLs, `http` instead of `https`, missing alt text, invalid X handles, a page URL with tracking parameters (`utm_*`, `gclid`, `fbclid` and similar) or a `#fragment`, and a page URL that uses a `javascript:` or `data:` scheme (matched case-insensitively, ignoring leading spaces and control characters and any tabs or new lines, as browsers do). Such a URL is left out of the canonical link and `og:url`.
- **Image size report**: dimensions, aspect ratio and a note when the image is small or will be cropped.
- **Copy-ready `<head>` snippet** with `<title>`, meta description, canonical link, Open Graph (`og:title`, `og:description`, `og:url`, `og:image`, `og:image:alt`, `og:type`, `og:site_name`) and X card tags. Every value is HTML-escaped and empty fields are left out.
- **Shareable link**: everything you type is kept in the URL hash, so the link restores the same state. A picked image file is not included.
- Dark and light themes, keyboard accessible, responsive down to 360px, works offline once loaded.

## How the estimates work

Search engines cut titles and descriptions by **pixel width**, not character count, and the width depends on the letters used. This tool measures your text with the canvas `measureText()` API in the fonts your browser has (Arial at 20px for titles and 14px for descriptions) and compares it with these guidelines:

| | Characters | Width |
| --- | --- | --- |
| Title | about 50 to 60 | about 580 px |
| Description | about 150 to 160 | about 920 px |

These numbers are common rules of thumb, **not limits published by any search engine**. Real results depend on the device, the fonts and the query, and search engines sometimes rewrite titles and descriptions entirely. The mobile preview wraps the title to two lines and the description to three at the width of the preview card; that is also an estimate.

The platform previews are approximations of each site's layout at the time of writing. Platforms change their designs, crop images differently on different screens and may show a smaller card for small images. The tool is not affiliated with Google, Meta, LinkedIn, X or WhatsApp.

## The tags

For a filled-in form the snippet looks like this:

```html
<title>Karachi Biryani House | Order Biryani Online in Karachi</title>
<meta name="description" content="Fresh dum biryani and karahi, cooked to order and delivered hot across Karachi.">
<link rel="canonical" href="https://www.example.com/menu/biryani">

<!-- Open Graph -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="Karachi Biryani House">
<meta property="og:title" content="Karachi Biryani House | Order Biryani Online in Karachi">
<meta property="og:description" content="Fresh dum biryani and karahi, cooked to order and delivered hot across Karachi.">
<meta property="og:url" content="https://www.example.com/menu/biryani">
<meta property="og:image" content="https://www.example.com/og-image.jpg">
<meta property="og:image:alt" content="A plate of chicken biryani with raita and salad">

<!-- X (Twitter) -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@example">
<meta name="twitter:title" content="Karachi Biryani House | Order Biryani Online in Karachi">
<meta name="twitter:description" content="Fresh dum biryani and karahi, cooked to order and delivered hot across Karachi.">
<meta name="twitter:image" content="https://www.example.com/og-image.jpg">
<meta name="twitter:image:alt" content="A plate of chicken biryani with raita and salad">
```

- `&`, `<`, `>`, `"` and `'` are escaped, so text such as `Tips & "Tricks"` cannot break the markup.
- Whitespace and line breaks inside values are collapsed to single spaces.
- A URL typed without a scheme (`example.com/page`) is written as `https://example.com/page`.
- An X handle can be typed as `name`, `@name`, `x.com/name` or `https://x.com/name`.
- If you only picked a local image, the snippet contains a reminder comment instead of a data URL, because `og:image` must be a public absolute URL.

## Shareable links

The form is stored in the part of the URL after `#`, for example:

```
https://asimcreative.github.io/seo-meta-preview/#t=My%20page&d=A%20short%20description&u=https%3A%2F%2Fexample.com
```

Browsers do not send the `#` part to the server, so the values stay in the link itself. Values read from a link are limited to 2,000 characters each.

## FAQ

### Is this SEO preview tool free?

Yes. It is free and open source under the MIT License, with no sign-up and no ads.

### Is anything I type sent to a server?

No. There is no server, no analytics and no cookies, and the tool never fetches the page at your URL. The one request it can make is loading the image URL you type; an image picked from your device is read locally.

### How long should a meta title and description be?

A common guideline is about 50 to 60 characters (about 580 px) for the title and about 150 to 160 characters (about 920 px) for the description. These are rules of thumb, not limits published by any search engine (see [How the estimates work](#how-the-estimates-work)).

### Why is my title cut off in Google?

Search results cut titles and descriptions by pixel width, not character count. The tool measures your text with the canvas `measureText()` API in your browser's fonts and shows where it would likely be cut, on desktop and mobile.

### What size should my Open Graph image be?

The commonly recommended share image is 1200 × 630 px (1.91:1). The image report warns when an image is smaller than 600 × 315 px, because some platforms then show it as a small thumbnail.

### Are the previews exactly what each platform shows?

No. They are approximations of each site's layout at the time of writing; platforms change their designs and crop images differently on different screens.

## Run it locally

The page uses JavaScript modules, which browsers only load over `http://`, not from a `file://` path. Serve the folder with any static server:

```bash
git clone https://github.com/asimcreative/seo-meta-preview.git
cd seo-meta-preview
npx serve .
```

Then open the address it prints. `python -m http.server` works too. If you open `index.html` directly from disk, the page shows a short notice explaining this.

There is nothing to install and nothing to build.

## Tests

All logic that does not touch the DOM lives in `js/lib/` and is covered by unit tests using the built-in `node:test` runner (Node 20 or newer). The pixel truncation is tested with a fake text measurer.

```bash
npm test
```

## Project structure

```
seo-meta-preview/
├── index.html            Page markup, inline icon sprite
├── css/
│   └── style.css         Themes, layout, editor and platform previews
├── js/
│   ├── main.js           Entry point: connects the form, previews, snippet and hash
│   ├── lib/              Pure logic, no DOM (unit tested)
│   │   ├── escape.js       HTML escaping and whitespace normalising
│   │   ├── url.js          URL parsing, display host and breadcrumb
│   │   ├── truncate.js     Pixel-width truncation and line wrapping
│   │   ├── guidelines.js   Length guidelines, ratings, image size notes
│   │   ├── snippet.js      <head> snippet builder and checks
│   │   ├── highlight.js    Safe syntax highlighting for the snippet
│   │   └── state.js        Encode and decode state in the URL hash
│   └── ui/               DOM code: editor, previews, image picker, theme
├── assets/               Favicon, sample image, social image, screenshot
└── tests/                node:test unit tests for js/lib
```

## Accessibility

- Every field has a visible label; meters are linked to their fields with `aria-describedby`.
- Length feedback is announced through a polite live region once typing pauses.
- Checks are a list with text labels, not colour alone.
- The code block with the tags is focusable and scrollable with the keyboard.
- Dark and light themes follow your system setting, with a toggle that is remembered on your device.
- Animations are turned off when `prefers-reduced-motion` is set.

## Contributing

Bug reports and pull requests are welcome, especially when a platform changes its preview layout.

1. Fork the repository and create a branch.
2. Keep logic in `js/lib/` free of DOM code, and add or update tests in `tests/`.
3. Run `npm test` and check the page in a browser (both themes, and a narrow window).
4. Open a pull request describing the change, with a screenshot of the platform if you changed a preview.

## License

[MIT](LICENSE) © 2026 Muhammad Asim Saleem

Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).
