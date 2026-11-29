/* KHIAN GRAKOWSKY — shared layout + behaviour. No build step, no dependencies. */
(function () {
  const KG = window.KG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Region + currency (TRY main) ---------- */
  const state = JSON.parse(localStorage.getItem("kg-locale") || "null") || { region: "TR", currency: KG.defaultCurrency };
  const saveLocale = () => localStorage.setItem("kg-locale", JSON.stringify(state));
  const money = (price) => KG.currencies[state.currency] + price[state.currency].toLocaleString(state.currency === "TRY" ? "tr-TR" : "en-US");
  window.KGmoney = money;

  window.mix = (str) => String(str);   /* single sans-serif family only */

  /* ---------- Image slot ---------- */
  window.slot = function (id, spec, extra = "", alt = null) {
    const altImg = alt ? `<img class="alt" src="assets/${alt}.jpg" alt="" onerror="this.remove()" onload="this.parentNode.classList.add('has-alt')">` : "";
    return `<div class="slot ${extra}" data-asset="${id}">
      <img src="assets/${id}.jpg" alt="" loading="lazy" onload="this.parentNode.classList.add('is-loaded')" onerror="this.style.display='none'">
      ${altImg}
      <span class="slot__label"><b>${id}</b><span>${spec}</span></span>
    </div>`;
  };

  const selectors = () => `
    <span class="selector" data-sel="region">${KG.regions.map(r => `<button data-region="${r.id}" aria-pressed="${state.region === r.id}">${r.label}</button>`).join("")}</span>
    <span class="selector" data-sel="currency">${Object.keys(KG.currencies).map(c => `<button data-currency="${c}" aria-pressed="${state.currency === c}">${c}</button>`).join("")}</span>`;

  /* ---------- Header / drawer / bag ---------- */
  const s = KG.season;
  const overlay = document.body.dataset.header === "overlay";
  document.body.insertAdjacentHTML("afterbegin", `
    <header class="header ${overlay ? "header--overlay" : ""}">
      <nav class="header__left">
        <button data-open="drawer">Menu</button>
        <a class="hide-m" href="shop.html">Shop</a>
        <a class="hide-m" href="collection.html">Collection</a>
      </nav>
      <a class="wordmark" href="index.html" aria-label="${KG.brand}" data-scramble>${KG.brand}</a>
      <nav class="header__right">
        <span class="hide-m muted clock" data-clock>IST 00:00:00</span>
        <button class="hide-m" data-open="drawer" data-currency-label>${state.currency}</button>
        <button data-open="cart">Bag <span data-cart-count>0</span></button>
      </nav>
    </header>
    <aside class="drawer" id="drawer">
      <div class="drawer__top"><span>${KG.brand}</span><button data-close>Close</button></div>
      <nav class="drawer__nav">
        <a href="shop.html?c=Men">Men <small>${KG.products.filter(p => p.gender === "Men").length} pieces</small></a>
        <a href="shop.html?c=Women">Women <small>${KG.products.filter(p => p.gender === "Women").length} pieces</small></a>
        <a href="shop.html?c=Accessories">Accessories <small>Coming soon</small></a>
        <a href="collection.html">Collection <small>${s.line} / ${s.code}</small></a>
        <a href="about.html">About</a>
      </nav>
      <div class="drawer__bottom"><span>Ship to</span>${selectors()}<span>English</span></div>
    </aside>
    <aside class="cart" id="cart">
      <div class="cart__top"><span>Bag <span data-cart-count>0</span></span><button data-close>Close</button></div>
      <div class="cart__body" data-cart-body>Your bag is empty</div>
      <a class="btn" href="shop.html">Continue shopping</a>
    </aside>`);

  /* ---------- Newsletter + footer ---------- */
  document.body.insertAdjacentHTML("beforeend", `
    <section class="newsletter">
      <p>Newsletter — first access to releases</p>
      <form onsubmit="event.preventDefault(); this.querySelector('input').value='Thank you'"><input type="email" placeholder="Email address" required><button>Subscribe</button></form>
    </section>
    <footer class="footer">
      <div class="footer__cols">
        <div><h4>Client service</h4><ul><li><a href="#">Contact</a></li><li><a href="#">Shipping</a></li><li><a href="#">Returns</a></li><li><a href="#">Size guide</a></li></ul></div>
        <div><h4>House</h4><ul><li><a href="collection.html">${s.line} / ${s.code}</a></li><li><a href="about.html">About</a></li><li><a href="#">Stockists</a></li></ul></div>
        <div><h4>Follow</h4><ul><li><a href="#">Instagram</a></li><li><a href="#">TikTok</a></li></ul></div>
        <div><h4>Region</h4><div style="display:grid;gap:4px">${selectors()}</div></div>
      </div>
      <div class="footer__mark"><img src="assets/LOGO-symbol.png" alt="" class="footer__symbol"><span data-type>${KG.brand}</span></div>
      <div class="footer__legal"><span>© ${new Date().getFullYear()} ${KG.brand} — ${KG.cities.map(c => c.name).join(" × ")}</span><span class="coords">${KG.cities.map(c => `<span>${c.code} ${c.lat} ${c.lon}</span>`).join("")}</span><span><a href="#">Terms</a> · <a href="#">Privacy</a> · <a href="#">KVKK</a></span></div>
    </footer>`);

  /* ---------- Interactions ---------- */
  document.addEventListener("click", (e) => {
    const r = e.target.closest("[data-region]");
    if (r) { state.region = r.dataset.region; state.currency = KG.regions.find(x => x.id === state.region).currency; saveLocale(); return location.reload(); }
    const c = e.target.closest("[data-currency]:not([data-currency-label])");
    if (c) { state.currency = c.dataset.currency; saveLocale(); return location.reload(); }
    const o = e.target.closest("[data-open]");
    if (o) { $("#" + o.dataset.open).classList.add("is-open"); return; }
    const x = e.target.closest("[data-close]");
    if (x) x.closest(".drawer, .cart").classList.remove("is-open");
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".is-open").forEach(el => el.classList.remove("is-open")); });

  /* ---------- Bag (demo — connect to Shopify later) ---------- */
  const bag = JSON.parse(localStorage.getItem("kg-bag") || "[]");
  function renderBag() {
    $$("[data-cart-count]").forEach(el => (el.textContent = bag.length));
    if (!bag.length) return;
    $("[data-cart-body]").innerHTML = `<div style="width:100%;display:grid;gap:8px;align-self:start;color:var(--color-fg)">${bag.map(i => {
      const p = KG.products.find(x => x.id === i.id);
      return `<div style="display:flex;justify-content:space-between"><span>${p.gender} — ${p.name} — ${i.size}</span><span>${money(p.price)}</span></div>`;
    }).join("")}</div>`;
  }
  window.addToBag = (item) => { bag.push(item); localStorage.setItem("kg-bag", JSON.stringify(bag)); renderBag(); $("#cart").classList.add("is-open"); };
  renderBag();

  /* ---------- Product card ---------- */
  window.card = (p) => {
    const sold = p.soldOut.length === p.sizes.length;
    const tag = p.comingSoon ? `<span class="card__tag pill">Coming soon</span>` : sold ? `<span class="card__tag pill">Sold out</span>` : "";
    return `<a class="card reveal" href="product.html?id=${p.id}">
      <div style="position:relative">${tag}${slot(`${p.id}-1`, "Front · 1600×2000", "", `${p.id}-2`)}</div>
      <div class="card__info"><span>${p.name}</span><span>${p.comingSoon ? "—" : money(p.price)}</span>
        <span class="card__sub">${p.gender} · ${p.type}</span>
        <span class="card__sizes">${p.sizes.join(" / ")}</span></div>
    </a>`;
  };

  /* ---------- Scroll reveal (call after a page renders) ---------- */
  window.reveal = () => {
    const io = new IntersectionObserver((es) => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { threshold: 0.1 });
    $$(".reveal").forEach(el => io.observe(el));
  };
})();
