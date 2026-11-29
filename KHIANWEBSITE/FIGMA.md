# Working on the site in Figma — step by step

How it works: **site → Figma (you design) → back to me (I code it)**.
Figma can't run the animations, so you import a *frozen* copy of each page, change it, and send it back. I then rebuild the live site to match.

---

## Part 1 — One-time setup (about 10 min)

1. **Install the main font on your Mac**
   Double-click `~/Downloads/Sparks/Sparks-Bar-Extranarrow.otf` → **Install Font**.
   Without it, Figma swaps in a different font when you import.
2. **Install the html.to.design Figma plugin**
   Figma → Resources (Shift+I) → Plugins → search **"html.to.design"** → Run (it saves to your plugins).
3. **Install the html.to.design Chrome extension**
   Chrome Web Store → search **"html.to.design"** → Add to Chrome.
   You need the extension because the Figma plugin can't reach a site that only runs on your own computer (localhost).
4. **Install the Tokens Studio Figma plugin** (for colours, sizes and spacing)
   Figma → Plugins → search **"Tokens Studio for Figma"**.

## Part 2 — Start the site on your computer

5. Open **Terminal** and run these two commands:
   ```bash
   cd ~/KHIANWEBSITE
   ```
   ```bash
   python3 -m http.server 5173
   ```
   Leave that window open; the site runs while it's open.
6. In **Chrome**, open: `http://localhost:5173/index.html?static`
   **`?static` matters.** It turns off every animation (intro, typewriter, image shutters, cursor) so the whole page is visible and imports cleanly.
   It stays on until you open any page with `?motion` added to the address.

## Part 3 — Capture each page

7. Set the width you want to design at. Chrome → View → Developer → Developer Tools → device toolbar icon (Cmd+Shift+M):
   - **Desktop: 1440 × 900**
   - **Mobile: 390 × 844**
8. On each page, click the **html.to.design extension icon → Import this page**. It downloads a `.h2d` file.
   Capture these pages:

   | Frame name | URL (add `?static` to each) |
   |---|---|
   | 01 Home | `localhost:5173/index.html` |
   | 02 Shop | `localhost:5173/shop.html` |
   | 03 Shop – Women | `localhost:5173/shop.html?c=Women` |
   | 04 Product | `localhost:5173/product.html?id=M01` |
   | 05 Product – Coming soon | `localhost:5173/product.html?id=A01` |
   | 06 Collection FW26 | `localhost:5173/collection.html` |
   | 07 About | `localhost:5173/about.html` |
   | 08 Menu open | any page → click MENU → then capture |
   | 09 Bag open | product page → pick a size → Add to bag → capture |

## Part 4 — Bring it into Figma

9. Create a new Figma design file: **"KHIAN GRAKOWSKY — Website"**.
10. Run **html.to.design** → **Import file** → drop in the `.h2d` files. Each one becomes an editable frame with real text layers, auto-layout and images.
11. Run **Tokens Studio** → **Load from file** → choose `~/KHIANWEBSITE/figma/tokens.json` → **Styles & Variables → Create variables**.
    This gives you the site's colours, font sizes and spacing as Figma variables.

## Part 5 — Design

12. You can change anything: layout, spacing, sizes, colours, copy, image crops, order of sections, new sections.
13. **Keep image layer names** like `HERO-01` or `M01-1`. Those are the filenames the site looks for. A new image box gets a new name, e.g. `CAMPAIGN-04`.
14. **Animations:** add a sticky note or comment beside the frame starting with **MOTION:**, e.g.
    *"MOTION: product names type in slower"* or *"MOTION: images reveal from the left, not the bottom"*.
    For a new animation idea, a short screen recording or a Figma Smart Animate prototype works best.

## Part 6 — Send it back to me

Pick one:

- **A. Export frames (simplest)**
  Select the changed frames → right panel **Export → PNG 2x** → save into `~/KHIANWEBSITE/figma/changes/` (e.g. `01-home-v2.png`).
  Add a `notes.md` in the same folder listing what changed, then tell me "changes are in figma/changes".
- **B. If you changed colours, sizes or spacing**
  Tokens Studio → **Export** (top-right menu) → save over `~/KHIANWEBSITE/figma/tokens.json`. I copy the new values into the site exactly.
- **C. Direct link (best, needs a Figma Dev seat)**
  Enable Figma's **Dev Mode MCP server** (Figma desktop → Preferences → Enable Dev Mode MCP Server) and connect it to Claude.
  After that, send me a frame link and I read the exact measurements myself.

When you want the animations back on in Chrome, open `localhost:5173/index.html?motion`.
