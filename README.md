# KHIAN GRAKOWSKY — Website (Demo)

> **⚠️ Demo and trial purposes only.**
> This repository is a work-in-progress prototype of the KHIAN GRAKOWSKY website. It is shared for preview, testing and feedback. It is **not** a live store, and nothing on it can be bought.

---

## Disclaimer

- **Not a real shop.** Products, prices (TRY / USD / EUR), sizes and stock levels are placeholders. Nothing is sold through this site, and no orders, payments or personal data are collected or processed.
- **Content is provisional.** Copy, collection details (RTW / FW26) and product information may change or be removed at any time.
- **Placeholder images.** Some images are not in yet and show as empty grey boxes.
- **No warranty.** The code is provided "as is" for demonstration, with no guarantee of completeness, accuracy or fitness for any purpose.

## Ownership and rights

- The **KHIAN GRAKOWSKY** name, logo, symbol, imagery and all brand material are the property of their owner. They are **not** licensed for reuse.
- Fonts in `/fonts` belong to their respective authors and are used under their own licences.
- The loader's street maps use data **© OpenStreetMap contributors**, available under the [Open Database License (ODbL)](https://www.openstreetmap.org/copyright).
- Publishing this repository does not grant any licence to the brand assets or the design. Please do not copy, redistribute or use them commercially without written permission.

## Run it locally

This is a static site with no build step.

```bash
python3 -m http.server 5173
```

Then open <http://localhost:5173>.

You can also open `index.html` directly in a browser.

| URL flag | Effect |
|---|---|
| `?static` | Turns all motion off, for screenshots and Figma capture |
| `?motion` | Turns motion back on |

The intro animation plays once per browser session. Open a new tab or window to see it again.

## Structure

```
index.html, shop.html, collection.html, product.html, about.html
css/      tokens.css (design tokens), style.css
js/       data.js (catalogue), main.js, motion.js (intro + motion),
          logo-data.js, map-ist.js, map-nyc.js (loader maps)
assets/   logos and images (see ASSETS.md)
fonts/    Sparks Bar Extra Narrow
figma/    Figma working files (see FIGMA.md)
```

## Feedback

This is a trial build. Issues and comments on design or behaviour are welcome through GitHub Issues.

---

© KHIAN GRAKOWSKY — Istanbul × New York. All rights reserved.
