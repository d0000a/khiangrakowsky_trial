/* ==========================================================
   KHIAN GRAKOWSKY — CONTENT
   Edit this file to change products, prices and copy.
   Image files go in /assets with the exact names the grey
   placeholders show (e.g. M01-1.jpg).
   ========================================================== */
window.KG = {
  brand: "KHIAN GRAKOWSKY",

  /* Istanbul × New York */
  cities: [
    { code: "IST", name: "Istanbul", tz: "Europe/Istanbul",  lat: "41.0082° N", lon: "28.9784° E" },
    { code: "NYC", name: "New York", tz: "America/New_York", lat: "40.7128° N", lon: "74.0060° W" }
  ],

  /* Currency: TRY is the main one. Set a fixed price per currency on each product. */
  currencies: { TRY: "₺", USD: "$", EUR: "€" },
  defaultCurrency: "TRY",
  regions: [
    { id: "TR",   label: "Turkey",        currency: "TRY" },
    { id: "INTL", label: "International", currency: "USD" }
  ],

  /* Shop filters */
  categories: ["All", "Men", "Women", "Accessories"],

  /* The only collection for now */
  season: {
    code: "FW26",
    line: "RTW",
    title: "Ready-to-Wear Fall/Winter 2026",
    city: "Istanbul × New York",
    date: "2026",
    looks: 12,
    statement: "Collection statement goes here — 60 to 120 words on the idea behind the season, the references, the casting, the music."
  },

  products: [
    /* ---- MEN — 3 tops ---- */
    { id: "M01", name: "Top 01", gender: "Men", type: "Top",
      price: { TRY: 4500, USD: 140, EUR: 130 }, sizes: ["S","M","L","XL"], soldOut: [] },
    { id: "M02", name: "Top 02", gender: "Men", type: "Top",
      price: { TRY: 4500, USD: 140, EUR: 130 }, sizes: ["S","M","L","XL"], soldOut: [] },
    { id: "M03", name: "Top 03", gender: "Men", type: "Top",
      price: { TRY: 4500, USD: 140, EUR: 130 }, sizes: ["S","M","L","XL"], soldOut: [] },

    /* ---- WOMEN — 2 tops + 1 micro short ---- */
    { id: "W01", name: "Top 01", gender: "Women", type: "Top",
      price: { TRY: 4000, USD: 125, EUR: 115 }, sizes: ["XS","S","M","L"], soldOut: [] },
    { id: "W02", name: "Top 02", gender: "Women", type: "Top",
      price: { TRY: 4000, USD: 125, EUR: 115 }, sizes: ["XS","S","M","L"], soldOut: [] },
    { id: "W03", name: "Micro Short", gender: "Women", type: "Micro short",
      price: { TRY: 3500, USD: 110, EUR: 100 }, sizes: ["XS","S","M","L"], soldOut: [] },

    /* ---- ACCESSORIES — 1, not released yet ---- */
    { id: "A01", name: "Accessory 01", gender: "Accessories", type: "Accessory",
      price: { TRY: 2500, USD: 80, EUR: 75 }, sizes: ["OS"], soldOut: [], comingSoon: true }
  ]
};
