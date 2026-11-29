/* ==========================================================
   KHIAN GRAKOWSKY — MOTION
   Typewriter · decode-scramble · shutter image reveals · intro
   · page transitions · cursor · orbiting symbol · live clock.

   Static mode (for Figma capture or screenshots): add ?static
   to any URL → every animation is off and all text is visible.
   Reduced-motion users get static mode automatically.
   ========================================================== */
(function () {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const q = new URLSearchParams(location.search);
  if (q.has("static")) sessionStorage.setItem("kg-static", "1");
  if (q.has("motion")) sessionStorage.removeItem("kg-static");
  const STATIC = sessionStorage.getItem("kg-static") === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.toggle("is-static", STATIC);

  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/—+*#";
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- Live clock (Istanbul) ---------- */
  const clock = () => {
    const f = tz => new Date().toLocaleTimeString("en-GB", { timeZone: tz, hour12: false, hour: "2-digit", minute: "2-digit" });
    const txt = window.KG.cities.map(c => `${c.code} ${f(c.tz)}`).join("  ·  ");
    $$("[data-clock]").forEach(el => (el.textContent = txt));
  };
  clock(); setInterval(clock, 1000);

  if (STATIC) { $$(".reveal").forEach(el => el.classList.add("is-in")); return; }

  /* ---------- Typewriter ----------
     Any element with [data-type], plus the selectors below, types itself
     character by character the first time it scrolls into view. */
  const AUTO_TYPE = [".hero__title", ".statement__text", ".statement__index", ".kicker > *", ".shop-head h1",
    ".pdp__name", ".look-head h1", ".look-head__meta > *", ".display", ".about__text .lead", ".drawer__nav a",
    ".looks figcaption > *", ".card__info > span:not(.card__sizes)", ".newsletter > p"];
  function prepType(el) {
    if (el.dataset.typed) return;
    el.dataset.typed = "1";
    // only type plain-text elements (keeps links/markup intact)
    if (el.children.length && !el.matches(".drawer__nav a")) return;
    const nodes = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
    nodes.forEach(n => { n.__full = n.textContent; n.textContent = ""; });
    el.__nodes = nodes;
    el.classList.add("typing-wait");
  }
  function type(el, speed = 28) {
    if (!el.__nodes || el.__done) return;
    el.__done = true;
    el.classList.remove("typing-wait"); el.classList.add("typing");
    const total = el.__nodes.reduce((a, n) => a + n.__full.length, 0);
    const per = Math.max(8, Math.min(speed, 1400 / total));   // long texts type faster
    let ni = 0, ci = 0;
    (function tick() {
      const n = el.__nodes[ni];
      if (!n) { setTimeout(() => el.classList.remove("typing"), 900); return; }
      ci++; n.textContent = n.__full.slice(0, ci);
      if (ci >= n.__full.length) { ni++; ci = 0; }
      setTimeout(tick, per * rand(0.4, 1.8));                  // irregular, like a real keyboard
    })();
  }
  const typeIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { setTimeout(() => type(e.target), rand(0, 250)); typeIO.unobserve(e.target); }
  }), { threshold: 0.4 });
  window.kgType = (root = document) => {
    $$(AUTO_TYPE.join(",") + ",[data-type]", root).forEach(el => { if (!el.closest(".drawer")) { prepType(el); typeIO.observe(el); } });
  };

  /* ---------- Decode scramble on hover ---------- */
  function scramble(el) {
    if (el.__busy || el.children.length) return;
    el.__busy = true;
    const final = el.__orig || (el.__orig = el.textContent);
    let frame = 0; const frames = 14;
    (function step() {
      el.textContent = final.split("").map((ch, i) =>
        ch === " " ? " " : i < (frame / frames) * final.length ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join("");
      if (++frame <= frames) requestAnimationFrame(() => setTimeout(step, 28));
      else { el.textContent = final; el.__busy = false; }
    })();
  }
  document.addEventListener("mouseover", e => {
    const el = e.target.closest("[data-scramble], .header a, .header button, .filters button, .kicker a, .footer a, .selector button, .link-line");
    if (el && !el.contains(e.relatedTarget)) scramble(el);
  });

  /* ---------- Shutter image reveal ---------- */
  const imgIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-shown"); imgIO.unobserve(e.target); }
  }), { threshold: 0.15 });
  window.kgShutter = (root = document) => $$(".slot", root).forEach(s => { s.classList.add("shutter"); imgIO.observe(s); });

  /* ---------- Cursor: small ring + typed label ---------- */
  if (matchMedia("(pointer: fine)").matches) {
    const cur = document.createElement("div");
    cur.className = "cursor"; cur.innerHTML = `<span class="cursor__dot"></span><span class="cursor__label"></span>`;
    document.body.appendChild(cur);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; });
    (function loop() { cx += (x - cx) * 0.18; cy += (y - cy) * 0.18; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); })();
    const label = cur.querySelector(".cursor__label");
    let current = "";
    document.addEventListener("mouseover", e => {
      const t = e.target.closest(".card") ? (e.target.closest(".card").querySelector(".card__tag") ? "Soon" : "View")
        : e.target.closest(".hero, .entry") ? "Enter"
        : e.target.closest(".looks figure, .spread figure") ? "Look"
        : e.target.closest("a, button") ? "" : "";
      if (t === current) return;
      current = t; cur.classList.toggle("has-label", !!t);
      label.textContent = ""; let i = 0;
      (function tw() { if (current !== t) return; label.textContent = t.slice(0, ++i); if (i < t.length) setTimeout(tw, 45); })();
      cur.classList.toggle("is-link", !!e.target.closest("a, button") && !t);
    });
    document.addEventListener("mousedown", () => cur.classList.add("is-down"));
    document.addEventListener("mouseup", () => cur.classList.remove("is-down"));
  }

  /* ---------- Page transitions: black curtain + typed destination ---------- */
  const curtain = document.createElement("div");
  curtain.className = "curtain"; curtain.innerHTML = `<span class="curtain__text"></span>`;
  document.body.appendChild(curtain);
  const ctext = curtain.querySelector(".curtain__text");
  function typeInto(el, str, cb) { let i = 0; el.textContent = ""; (function t() { el.textContent = str.slice(0, ++i); i < str.length ? setTimeout(t, rand(18, 50)) : cb && cb(); })(); }

  const firstVisit = !sessionStorage.getItem("kg-intro");
  if (!firstVisit) {
    curtain.classList.add("is-on", "is-leaving");                       // arrive: curtain lifts
    requestAnimationFrame(() => requestAnimationFrame(() => curtain.classList.remove("is-on")));
    setTimeout(() => curtain.classList.remove("is-leaving"), 900);
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || a.target || e.metaKey || e.ctrlKey || a.getAttribute("href").startsWith("#")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    e.preventDefault();
    const name = (a.closest(".card") ? "Product" : (a.__orig || a.textContent.trim() || "KHIAN GRAKOWSKY")).split("\n")[0].slice(0, 40);
    curtain.classList.add("is-on");
    typeInto(ctext, "→ " + name, () => setTimeout(() => (location.href = url.href), 180));
  });
  addEventListener("pageshow", e => { if (e.persisted) curtain.classList.remove("is-on"); });

  /* ---------- Landing (once per session, homepage only) ----------
     A survey sheet of Istanbul or New York, picked at random each visit:
     real OpenStreetMap streets (js/map-ist.js / js/map-nyc.js) under a
     numbered grid, with a few cells filled in like printed plates.
     The brand symbol (sampled from the logo file) assembles on top from
     grainy, uneven micro-particles. The cursor is a lens: it brightens the
     streets, reads out the real cell + coordinates and gently pushes the
     particles; moving clusters are blob-tracked. Click to enter. */
  function landing(done) {
    const KG = window.KG;
    const key = Math.random() < 0.5 ? "ist" : "nyc";
    const city = KG.cities[key === "ist" ? 0 : 1];
    const FG = "#f2f1ec";
    /* point-cloud dot: a tiny bright core with a soft glow, drawn additively */
    const SPR = document.createElement("canvas"); SPR.width = SPR.height = 16;
    {
      const g = SPR.getContext("2d"), gr = g.createRadialGradient(8, 8, 0, 8, 8, 8);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.28, "rgba(250,250,248,0.85)");
      gr.addColorStop(0.5, "rgba(242,241,236,0.18)"); gr.addColorStop(1, "rgba(242,241,236,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 16, 16);
    }
    const el = document.createElement("div");
    el.className = "landing";
    el.innerHTML = `<canvas></canvas><div class="landing__grain"></div>
      <div class="landing__finder"><i></i><i></i><i></i><i></i></div>
      <div class="landing__callout"><span data-cell></span><span data-lat></span><span data-lon></span></div>
      <span class="landing__count">000</span>
      <div class="landing__row"><span data-ist class="${key === "ist" ? "is-here" : ""}"></span><span>${KG.brand}</span><span data-nyc class="${key === "nyc" ? "is-here" : ""}"></span></div>
      <span class="landing__credit">Map data © OpenStreetMap contributors</span>
      <button class="landing__enter pill">Enter</button>`;
    document.body.appendChild(el);
    document.documentElement.classList.add("is-locked");

    const cv = el.querySelector("canvas"), ctx = cv.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = innerWidth, H = innerHeight, parts = [];
    const clamp = v => Math.max(0, Math.min(1, v));
    const ease = v => 1 - Math.pow(1 - v, 3);
    const off = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); const x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); return [c, x]; };

    /* --- grain: one noise tile, shifted in steps by CSS --- */
    {
      const g = document.createElement("canvas"); g.width = g.height = 180;
      const gx = g.getContext("2d"), id = gx.createImageData(180, 180);
      for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255 | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = Math.random() < 0.55 ? 34 : 0; }
      gx.putImageData(id, 0, 0);
      el.querySelector(".landing__grain").style.backgroundImage = `url(${g.toDataURL()})`;
    }

    /* --- map: loaded on demand, decoded into polylines with bounding boxes --- */
    let map = null, mapFailed = false;
    const sc = document.createElement("script");
    sc.src = `js/map-${key}.js`;
    sc.onload = () => { map = decode(window.KG_MAP); build(); };
    sc.onerror = () => { mapFailed = true; };
    document.head.appendChild(sc);
    function decode(m) {
      const layers = m.layers.map(str => !str ? [] : str.split("|").map(line => {
        const tk = line.split(" "), a = new Float32Array(tk.length * 2);
        let x = 0, y = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (let i = 0; i < tk.length; i++) {
          const t = tk[i], c = t.indexOf(",");
          x += parseInt(t.slice(0, c), 16); y += parseInt(t.slice(c + 1), 16);
          const X = x / 2, Y = y / 2; a[i * 2] = X; a[i * 2 + 1] = Y;
          if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
        }
        return { a, x0, y0, x1, y1 };
      }));
      return Object.assign({}, m, { layers });
    }
    // styles per layer: [alpha, width] for [major, secondary, minor, paths]
    const ST_BASE = [[0.26, 1.1], [0.16, 0.75], [0.1, 0.5], [0.05, 0.45]];
    const ST_LENS = [[1, 1.7], [1, 1.15], [0.8, 0.8], [0.5, 0.6]];
    function streets(c, T, col, st, box) {
      c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = col;
      for (let li = 3; li >= 0; li--) {
        const [al, lw] = st[li]; if (!al) continue;
        c.globalAlpha = al; c.lineWidth = lw; c.beginPath();
        for (const p of map.layers[li]) {
          if (box && (T.ox + p.x1 * T.s < box[0] || T.ox + p.x0 * T.s > box[2] || T.oy + p.y1 * T.s < box[1] || T.oy + p.y0 * T.s > box[3])) continue;
          const a = p.a; c.moveTo(T.ox + a[0] * T.s, T.oy + a[1] * T.s);
          for (let i = 2; i < a.length; i += 2) c.lineTo(T.ox + a[i] * T.s, T.oy + a[i + 1] * T.s);
        }
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    function speckle(c, w, h, col, n, al) {
      c.fillStyle = col;
      for (let i = 0; i < n; i++) { c.globalAlpha = Math.random() * al; c.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
      c.globalAlpha = 1;
    }

    /* --- sheet geometry + pre-rendered layers (rebuilt on resize) --- */
    let T, F = {}, baseCv, lensCv, cells = [], site = { x: 0, y: 0 }, mpp = 1, rings = [];
    function buildSheet() {
      const fx = Math.round(W * (W > H ? 0.07 : 0.06)), fy = Math.round(Math.max(118, H * 0.15));
      const fw = W - fx * 2, fh = H - fy - Math.max(140, H * 0.18);
      const cols = W > H ? 10 : 6, cw = fw / cols, rows = Math.max(3, Math.round(fh / cw)), ch = fh / rows;
      F = { fx, fy, fw, fh, cols, rows, cw, ch };
      if (!map) return;
      const s = Math.max(W / map.w, H / map.h) * 1.08;
      let ox = W / 2 - map.site[0] * s, oy = H / 2 - map.site[1] * s;
      ox = Math.min(0, Math.max(W - map.w * s, ox)); oy = Math.min(0, Math.max(H - map.h * s, oy));
      T = { s, ox, oy };
      site = { x: ox + map.site[0] * s, y: oy + map.site[1] * s };
      const [S, Wl, N, E] = map.bbox;
      mpp = (E - Wl) * 111320 * Math.cos(((S + N) / 2) * Math.PI / 180) / map.w / s;   // metres per screen px

      let bx; [baseCv, bx] = off(W, H); streets(bx, T, FG, ST_BASE);
      let lx; [lensCv, lx] = off(W, H); streets(lx, T, FG, ST_LENS);

      // cells: a cluster of plates around the site, each a different print of the same streets
      const scol = Math.floor((site.x - fx) / cw), srow = Math.floor((site.y - fy) / ch);
      const cand = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const d = Math.hypot(c - scol, (r - srow) * 1.2);
        cand.push({ c, r, w: Math.exp(-d / 2.2) * (0.35 + Math.random()) });
      }
      cand.sort((a, b) => b.w - a.w);
      const n = Math.min(cand.length, W > H ? 11 : 7);
      cells = cand.slice(0, n).map((k, i) => {
        const x = fx + k.c * cw, y = fy + k.r * ch, rnd = Math.random();
        const kind = i === 1 || i === 4 ? "inv" : i === 0 ? "dense" : rnd < 0.2 ? "inv" : rnd < 0.6 ? "dense" : "zoom";
        const [kc, kx] = off(cw, ch), box = [0, 0, cw, ch], TC = { s, ox: ox - x, oy: oy - y };
        if (kind === "inv") {                                  // inverted print: paper ground, ink streets
          kx.fillStyle = "#cfcdc6"; kx.fillRect(0, 0, cw, ch);
          streets(kx, TC, "#0a0a0a", [[1, 2], [0.9, 1.3], [0.75, 0.9], [0.45, 0.6]], box);
          speckle(kx, cw, ch, "#000", cw * ch * 0.05, 0.5);
        } else if (kind === "dense") {                         // over-exposed plate
          kx.fillStyle = "#262626"; kx.fillRect(0, 0, cw, ch);
          speckle(kx, cw, ch, FG, cw * ch * 0.25, 0.22);
          streets(kx, TC, FG, [[1, 2.6], [1, 1.7], [1, 1.2], [0.85, 0.9]], box);
          speckle(kx, cw, ch, "#000", cw * ch * 0.06, 0.5);
        } else {                                               // 2.6x detail enlargement
          const z = 2.6, mx0 = (x + cw / 2 - ox) / s, my0 = (y + ch / 2 - oy) / s;
          kx.fillStyle = "#050505"; kx.fillRect(0, 0, cw, ch);
          streets(kx, { s: s * z, ox: cw / 2 - mx0 * s * z, oy: ch / 2 - my0 * s * z }, FG, [[1, 3.4], [1, 2.2], [0.9, 1.4], [0.5, 0.9]], box);
          speckle(kx, cw, ch, FG, cw * ch * 0.03, 0.3);
        }
        kx.fillStyle = "#000"; kx.globalAlpha = 0.12;           // faint scanlines
        for (let yy = 0; yy < ch; yy += 3) kx.fillRect(0, yy, cw, 1);
        kx.globalAlpha = 1;
        return { x, y, cv: kc, delay: 1.1 + i * 0.32 + Math.random() * 0.2 };
      });
      const far = cand[Math.floor(cand.length * (0.2 + Math.random() * 0.3))];
      rings = [
        { x: site.x, y: site.y, r: cw * 1.7, d: 1.3 },
        { x: site.x, y: site.y, r: cw * 3.3, d: 1.7 },
        { x: fx + (far.c + 0.5) * cw, y: fy + (far.r + 0.5) * ch, r: cw * 2.2, d: 2.2 },
      ];
    }

    /* --- logo particles --- */
    const logo = new Image();
    logo.src = window.KG_LOGO || "assets/LOGO-symbol.png";
    function sampleLogo() {
      const iw = logo.naturalWidth, ih = logo.naturalHeight;
      const oc = document.createElement("canvas"); oc.width = iw; oc.height = ih;
      const o = oc.getContext("2d"); o.drawImage(logo, 0, 0);
      const px = o.getImageData(0, 0, iw, ih).data;
      let x0 = iw, y0 = ih, x1 = 0, y1 = 0;
      for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) if (px[(y * iw + x) * 4] > 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const bw = x1 - x0, bh = y1 - y0;
      const scale = Math.min(W * 0.5 / bw, H * 0.42 / bh);
      const step = Math.max(1.4, 2.7 / scale);
      // thickness: a blurred copy of the mask — high in the crescents, low on thin lines
      const bc = document.createElement("canvas"); bc.width = iw; bc.height = ih;
      const b = bc.getContext("2d"); b.filter = `blur(${Math.round(bw * 0.022)}px)`; b.drawImage(logo, 0, 0);
      const th = b.getImageData(0, 0, iw, ih).data;
      const out = [];
      for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) {
        const i = ((y | 0) * iw + (x | 0)) * 4;
        if (px[i] > 140) out.push({ x: (x - x0 - bw / 2 + (Math.random() - 0.5) * step) * scale, y: (y - y0 - bh / 2 + (Math.random() - 0.5) * step) * scale, t: th[i] / 255 });
      }
      depth = bw * scale * 0.1;
      return out;
    }
    let depth = 30;
    function buildParticles() {
      if (!logo.complete || !logo.naturalWidth) return;
      const homes = sampleLogo();
      homes.forEach(h => (h.a = (Math.atan2(h.y, h.x) + Math.PI * 2.5) % (Math.PI * 2) + Math.random() * 0.35));
      homes.sort((a, b) => a.a - b.a);
      const old = parts;
      parts = homes.map((h, i) => {
        const p = old[i] || { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, seed: Math.random() * 1000,
          r: 1.3 + Math.random() * 0.9 };
        // front or back shell of the volume, thicker where the shape is thicker
        p.lx = h.x; p.ly = h.y; p.lz = (Math.random() < 0.5 ? -1 : 1) * depth * (0.12 + h.t * 0.9) * (0.75 + Math.random() * 0.25);
        p.hx = W / 2 + h.x; p.hy = H / 2 + h.y;
        p.order = i / homes.length; return p;
      });
    }
    function build() {
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildSheet(); buildParticles();
    }
    logo.onload = build;
    build();
    let rz; const onResize = () => { clearTimeout(rz); rz = setTimeout(build, 150); };
    addEventListener("resize", onResize);

    /* --- input --- */
    let mx = W * 0.3, my = H * 0.4, px = mx, py = my, moved = false, pvx = 0, pvy = 0;
    const t0 = performance.now();
    const onMove = e => { const p = e.touches ? e.touches[0] : e; mx = p.clientX; my = p.clientY; moved = true; };
    addEventListener("mousemove", onMove); addEventListener("touchmove", onMove, { passive: true });

    let progress = 0, loaded = document.readyState === "complete";
    addEventListener("load", () => { loaded = true; });

    const finder = el.querySelector(".landing__finder"), callout = el.querySelector(".landing__callout");
    const cellEl = callout.querySelector("[data-cell]"), latEl = callout.querySelector("[data-lat]"), lonEl = callout.querySelector("[data-lon]");
    const countEl = el.querySelector(".landing__count");
    const R = 170, LENS = 150;
    const font = sz => `${sz}px "KG Main", Helvetica, Arial, sans-serif`;
    const fmt = (v, pos, neg) => `${Math.abs(v).toFixed(4)}° ${v < 0 ? neg : pos}`;

    let raf, ready = false, leaving = false, leaveT = 0, leaveAt = 0, rotX = 0, rotY = 0;
    function frame(now) {
      const t = (now - t0) / 1000;
      if (leaving) leaveT = Math.min(1, (now - leaveAt) / 1600);
      if (!moved) { mx = W / 2 + Math.cos(t * 0.35) * W * 0.3; my = H / 2 + Math.sin(t * 0.6) * H * 0.2; }
      const npx = px + (mx - px) * 0.09, npy = py + (my - py) * 0.09;
      pvx = npx - px; pvy = npy - py; px = npx; py = npy;
      const cursorSpeed = Math.min(1, Math.hypot(pvx, pvy) / 16);

      const have = parts.length && (map || mapFailed);
      const goal = Math.min(1, t / 5.2) * (loaded && have ? 1 : 0.9);
      progress += (goal - progress) * 0.035;
      if (progress > 0.995 && !ready && have) { progress = 1; ready = true; el.classList.add("is-ready"); }
      countEl.textContent = String(Math.round(progress * 100)).padStart(3, "0");

      ctx.clearRect(0, 0, W, H);
      const { fx, fy, fw, fh, cols, rows, cw, ch } = F;

      if (map && baseCv) {
        /* --- base streets, flickering in like a warming lamp --- */
        const mapA = ease(clamp((t - 0.3) / 1.8)) * (t < 2.4 && Math.random() < 0.07 ? 0.45 : 1);
        ctx.globalAlpha = mapA; ctx.drawImage(baseCv, 0, 0, W, H);
        ctx.globalAlpha = 0.5; ctx.fillStyle = "#000";       // dim the margins outside the sheet
        ctx.fillRect(0, 0, W, fy); ctx.fillRect(0, fy + fh, W, H - fy - fh); ctx.fillRect(0, fy, fx, fh); ctx.fillRect(fx + fw, fy, W - fx - fw, fh);
        ctx.globalAlpha = 1;

        /* --- lens: brighter streets under the cursor --- */
        ctx.save(); ctx.beginPath(); ctx.arc(px, py, LENS, 0, Math.PI * 2); ctx.clip();
        ctx.globalAlpha = mapA * 0.4; ctx.drawImage(lensCv, 0, 0, W, H); ctx.restore();
        ctx.globalAlpha = 1;

        /* --- plates: each cell shutters open in steps --- */
        for (const c of cells) {
          const k = Math.floor(clamp((t - c.delay) / 0.55) * 7) / 7;
          if (k <= 0) continue;
          ctx.globalAlpha = 0.28; ctx.drawImage(c.cv, 0, 0, c.cv.width, c.cv.height * k, c.x, c.y, cw, ch * k); ctx.globalAlpha = 1;
        }

        /* --- dotted rings --- */
        ctx.setLineDash([1, 4]); ctx.lineDashOffset = -t * 5; ctx.lineWidth = 1; ctx.strokeStyle = "rgba(242,241,236,0.32)";
        for (const r of rings) {
          const k = ease(clamp((t - r.d) / 2.4)); if (!k) continue;
          ctx.beginPath(); ctx.arc(r.x, r.y, r.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
        }
        ctx.setLineDash([]);

        /* --- site cross --- */
        const sk = clamp((t - 0.9) / 0.4);
        if (sk) {
          ctx.globalAlpha = sk; ctx.fillStyle = FG;
          ctx.fillRect(site.x - 6, site.y - 0.5, 12, 1); ctx.fillRect(site.x - 0.5, site.y - 6, 1, 12);
          ctx.font = font(10); ctx.textBaseline = "top"; ctx.fillText(city.code, site.x + 6, site.y + 5);
          ctx.globalAlpha = 1;
        }
      }

      if (cols) {
        /* --- grid, plotted line by line --- */
        ctx.strokeStyle = "rgba(242,241,236,0.24)"; ctx.lineWidth = 1; ctx.beginPath();
        for (let i = 0; i <= cols; i++) { const x = Math.round(fx + i * cw) + 0.5, k = ease(clamp((t - 0.1 - i * 0.05) / 0.9)); if (k) { ctx.moveTo(x, fy); ctx.lineTo(x, fy + fh * k); } }
        for (let j = 0; j <= rows; j++) { const y = Math.round(fy + j * ch) + 0.5, k = ease(clamp((t - 0.2 - j * 0.05) / 0.9)); if (k) { ctx.moveTo(fx, y); ctx.lineTo(fx + fw * k, y); } }
        ctx.stroke();

        /* --- sheet type: city, compass, metre scale --- */
        const ta = clamp((t - 0.5) / 0.6);
        ctx.globalAlpha = ta; ctx.fillStyle = FG; ctx.textAlign = "center";
        ctx.font = font(18); ctx.textBaseline = "alphabetic"; ctx.fillText(city.name.toUpperCase(), W / 2, fy - 52);
        ctx.font = font(10); ctx.fillStyle = "rgba(242,241,236,0.6)"; ctx.fillText(`${city.lat}   ${city.lon}`, W / 2, fy - 38);
        ctx.fillStyle = FG; ctx.font = font(14);
        ctx.textBaseline = "bottom"; ctx.fillText("N", W / 2, fy - 8);
        ctx.textBaseline = "top"; ctx.fillText("S", W / 2, fy + fh + 26);
        ctx.textBaseline = "middle"; ctx.fillText("W", fx - 20, fy + fh / 2); ctx.fillText("E", fx + fw + 20, fy + fh / 2);
        if (map) {
          ctx.font = font(9); ctx.fillStyle = "rgba(242,241,236,0.55)"; ctx.textBaseline = "top";
          for (let i = 0; i <= cols; i += 2) ctx.fillText(i === cols ? "M" : String(Math.round(i * cw * mpp / 50) * 50), fx + i * cw, fy + fh + 8);
        }
        ctx.textAlign = "left"; ctx.globalAlpha = 1;

        /* --- cell under the cursor --- */
        const hc = Math.floor((px - fx) / cw), hr = Math.floor((py - fy) / ch);
        const inside = hc >= 0 && hc < cols && hr >= 0 && hr < rows;
        if (inside && t > 1.2 && !leaving) {
          ctx.strokeStyle = "rgba(242,241,236,0.95)"; ctx.strokeRect(Math.round(fx + hc * cw) + 0.5, Math.round(fy + hr * ch) + 0.5, Math.round(cw), Math.round(ch));
        }
        cellEl.textContent = inside ? `${String.fromCharCode(65 + hr)}${String(hc + 1).padStart(2, "0")}` : "—";
      }

      /* --- particles: the symbol as a 3D point cloud — front and back shells of a volume,
             rippling slowly, turning with the cursor; dots add light where they overlap --- */
      const tY = (moved ? (px / W - 0.5) * 0.7 : Math.sin(t * 0.25) * 0.45) + (1 - progress) * 1.2;
      const tX = moved ? -(py / H - 0.5) * 0.45 : Math.sin(t * 0.2) * 0.16;
      rotY += (tY - rotY) * 0.04; rotX += (tX - rotX) * 0.04;
      const cY = Math.cos(rotY), sY = Math.sin(rotY), cX = Math.cos(rotX), sX = Math.sin(rotX), PERS = 1100;
      const bins = new Map(), CELL = 64;
      for (const p of parts) {
        const lz = p.lz + depth * 0.32 * Math.sin(p.lx * 0.016 + t * 0.8) * Math.cos(p.ly * 0.021 - t * 0.55);
        const X = p.lx * cY + lz * sY, Z1 = -p.lx * sY + lz * cY;
        const Y = p.ly * cX - Z1 * sX, Z = p.ly * sX + Z1 * cX, f = PERS / (PERS + Z);
        p.hx = W / 2 + X * f; p.hy = H / 2 + Y * f; p.f = f; p.z = Z;
        const gathered = !leaving && p.order < progress;
        if (gathered) { p.vx += (p.hx - p.x) * 0.012; p.vy += (p.hy - p.y) * 0.012; }
        else if (!leaving) { p.vx += Math.sin(t * 0.4 + p.seed) * 0.012; p.vy += Math.cos(t * 0.3 + p.seed * 1.3) * 0.012; }
        const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
        if (moved && !leaving && d2 < R * R) {
          const d = Math.sqrt(d2) || 1, e1 = 1 - d / R, f = e1 * e1 * (0.35 + cursorSpeed * 1.1);
          p.vx += (dx / d) * f + pvx * 0.02 * e1; p.vy += (dy / d) * f + pvy * 0.02 * e1;
        }
        const damp = leaving ? 0.965 : 0.84; p.vx *= damp; p.vy *= damp;
        p.x += p.vx; p.y += p.vy;
        p.g = gathered;
      }
      {                                                       // a dark pool under the symbol so the silver reads
        const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.min(W, H) * 0.5);
        g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(0.6, "rgba(0,0,0,0.3)"); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = progress * (1 - leaveT); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      }
      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        const sp = Math.abs(p.vx) + Math.abs(p.vy);
        const lit = clamp(0.6 - p.z / (depth * 2.4));           // nearer dots brighter, far shell fades back
        const a = leaving ? Math.max(0, 0.7 - leaveT) * (0.4 + lit * 0.6) : p.g ? Math.min(1, 0.28 + lit * 0.55 + sp * 0.05) : 0.16;
        ctx.globalAlpha = a;
        const r = p.g || leaving ? p.r * p.f : 1;
        ctx.drawImage(SPR, p.x - r, p.y - r, r * 2, r * 2);
        if (sp > 0.9 && !leaving) {
          const k = ((p.x / CELL) | 0) + "," + ((p.y / CELL) | 0);
          let c = bins.get(k);
          if (!c) bins.set(k, (c = { x0: p.x, y0: p.y, x1: p.x, y1: p.y, n: 0 }));
          if (p.x < c.x0) c.x0 = p.x; if (p.x > c.x1) c.x1 = p.x; if (p.y < c.y0) c.y0 = p.y; if (p.y > c.y1) c.y1 = p.y; c.n++;
        }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";

      /* --- blob tracking --- */
      let blobs = [...bins.values()].filter(c => c.n >= 8);
      for (let merged = true; merged;) {
        merged = false;
        outer: for (let i = 0; i < blobs.length; i++) for (let j = i + 1; j < blobs.length; j++) {
          const a = blobs[i], b = blobs[j];
          if (a.x0 - 8 < b.x1 && b.x0 - 8 < a.x1 && a.y0 - 8 < b.y1 && b.y0 - 8 < a.y1) {
            a.x0 = Math.min(a.x0, b.x0); a.y0 = Math.min(a.y0, b.y0); a.x1 = Math.max(a.x1, b.x1); a.y1 = Math.max(a.y1, b.y1); a.n += b.n;
            blobs.splice(j, 1); merged = true; break outer;
          }
        }
      }
      blobs = blobs.filter(b => b.n >= 14).sort((a, b) => a.x0 - b.x0).slice(0, 9);
      ctx.lineWidth = 1; ctx.font = font(9); ctx.textBaseline = "bottom";
      ctx.strokeStyle = "rgba(242,241,236,0.12)";
      ctx.beginPath();
      blobs.forEach((b, i) => { const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; i ? ctx.lineTo(cx, cy) : ctx.moveTo(cx, cy); });
      ctx.stroke();
      blobs.forEach((b, i) => {
        const pad = 6, x = b.x0 - pad, y = b.y0 - pad, w = b.x1 - b.x0 + pad * 2, h = b.y1 - b.y0 + pad * 2;
        ctx.strokeStyle = "rgba(242,241,236,0.45)"; ctx.strokeRect(x + 0.5, y + 0.5, w, h);
        ctx.fillStyle = "rgba(242,241,236,0.7)";
        ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillRect(x + w - 2, y + h - 2, 3, 3);
        ctx.fillText(`ID ${String(i + 1).padStart(2, "0")}  ${Math.round(x + w / 2)}.${Math.round(y + h / 2)}  N${b.n}`, x, y - 3);
      });

      /* --- viewfinder + live coordinates read off the map --- */
      finder.style.transform = `translate(${px}px, ${py}px)`;
      callout.style.transform = `translate(${px + 70}px, ${py - 70}px)`;
      if (map && T) {
        const [S, Wl, N, E] = map.bbox, mxu = (px - T.ox) / T.s, myu = (py - T.oy) / T.s;
        latEl.textContent = fmt(N - (myu / map.h) * (N - S), "N", "S");
        lonEl.textContent = fmt(Wl + (mxu / map.w) * (E - Wl), "E", "W");
      }

      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    const clocks = () => {
      const f = tz => new Date().toLocaleTimeString("en-GB", { timeZone: tz, hour12: false });
      el.querySelector("[data-ist]").textContent = `${KG.cities[0].code} ${f(KG.cities[0].tz)}`;
      el.querySelector("[data-nyc]").textContent = `${KG.cities[1].code} ${f(KG.cities[1].tz)}`;
    };
    clocks(); const ci = setInterval(clocks, 1000);

    function enter(e) {
      if (e && e.cancelable) { e.preventDefault(); e.stopPropagation(); }
      if (!ready || leaving) return;
      const block = ev => { ev.preventDefault(); ev.stopPropagation(); };
      addEventListener("click", block, true); setTimeout(() => removeEventListener("click", block, true), 2400);
      leaving = true; leaveAt = performance.now();
      const ox = e && e.clientX != null ? e.clientX : W / 2, oy = e && e.clientY != null ? e.clientY : H / 2;
      for (const p of parts) {
        const dx = p.x - ox, dy = p.y - oy, d = Math.hypot(dx, dy) || 1, f = 2.5 + Math.random() * 3.5;
        p.vx += (dx / d) * f; p.vy += (dy / d) * f;
      }
      el.style.setProperty("--ix", ox + "px"); el.style.setProperty("--iy", oy + "px");
      el.classList.add("is-out");
      const max = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) + 170 + 160;
      const s0 = performance.now();
      (function iris(n) {
        const p = Math.min(1, (n - s0) / 1900), q = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        el.style.setProperty("--ir", (q * max - 160) + "px");
        if (p < 1) requestAnimationFrame(iris);
      })(s0);
      ["click", "wheel", "keydown", "touchend"].forEach(t => removeEventListener(t, enter, { capture: true }));
      setTimeout(() => {
        cancelAnimationFrame(raf); clearInterval(ci);
        removeEventListener("resize", onResize); removeEventListener("mousemove", onMove); removeEventListener("touchmove", onMove);
        document.documentElement.classList.remove("is-locked");
        el.parentNode && el.parentNode.removeChild(el);
        done();
      }, 2000);
    }
    ["click", "wheel", "keydown", "touchend"].forEach(t => addEventListener(t, enter, { capture: true, passive: false }));
  }

  /* ---------- Boot ---------- */
  function start() { kgType(); kgShutter(); }
  if (firstVisit && document.body.hasAttribute("data-landing")) { sessionStorage.setItem("kg-intro", "1"); landing(start); }
  else { sessionStorage.setItem("kg-intro", "1"); start(); }

  /* re-run after pages render dynamic content (shop filter etc.) */
  const oldReveal = window.reveal;
  window.reveal = () => { oldReveal && oldReveal(); if (document.readyState !== "loading") { kgType(); kgShutter(); } };
})();
