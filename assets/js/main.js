const $ = (s) => document.querySelector(s),
  main = $("main"),
  dlg = $("dialog"),
  page = document.body.dataset.page;
const pages = [
  "index",
  "about",
  "collections",
  "rings",
  "necklaces",
  "earrings",
  "bangles",
  "bridal",
  "mens-jewellery",
  "custom-design",
  "jewellery-finder",
  "price-estimator",
  "gallery",
  "appointment",
];
const titles = [
  "Home",
  "Our story",
  "Collections",
  "Rings",
  "Necklaces",
  "Earrings",
  "Bangles",
  "Bridal",
  "Men’s jewellery",
  "Custom design",
  "Jewellery finder",
  "Price estimator",
  "Gallery",
  "Appointment",
];
const cats = titles.slice(3, 9),
  params = new URLSearchParams(location.search);
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const money = (p) =>
  (p / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });
const pic = (id, alt, cls = "") =>
  `<img class="${cls}" loading="lazy" src="assets/images/${id}.webp" alt="${esc(alt)}">`;
const link = (i, label = titles[i], cls = "", q = "") =>
  `<a class="${cls}" href="${pages[i]}.html${q}">${label}</a>`;
const btn = (label, act, id = "", cls = "") =>
  `<button type="button" class="${cls}" data-act="${act}" data-id="${id}">${label}</button>`;
const options = (list, val) =>
  list
    .map(
      (v) =>
        `<option ${v === val ? "selected" : ""} value="${esc(v)}">${esc(v) || "Any"}</option>`,
    )
    .join("");
const select = (key, label, list, val) =>
  `<label>${label}<select name="${key}">${options(list, val)}</select></label>`;
const field = (
  key,
  label,
  v = "",
  type = "number",
  attr = 'min="0" max="1000000" step=".01" required',
) =>
  `<label>${label}<input type="${type}" name="${key}" value="${esc(v)}" ${attr}></label>`;
const values = (f) => Object.fromEntries(new FormData(f));
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" stroke="currentColor" fill="none" stroke-width="1.5"><path d="${{ heart: "M12 21 3 12C-3 4 7 0 12 7C17 0 27 4 21 12Z", bag: "M4 8H20L21 22H3ZM8 10V6A4 4 0 0 1 16 6V10", menu: "M2 6H22M2 12H22M2 18H22", search: "M21 21L16 16M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10" }[k]}"/></svg>`;
let products,
  gems,
  packages,
  gallery,
  team,
  reviews,
  all,
  rates,
  saved,
  favs,
  basket,
  compare,
  modal,
  active,
  credit = 0;
const find = (id) => all.find((p) => p.id === id);
const stone = (n) => gems.find((g) => g.name === n);
function read(k, f) {
  try {
    return JSON.parse(localStorage.getItem("sj." + k)) ?? f;
  } catch {
    return f;
  }
}
function put(k, v) {
  try {
    localStorage.setItem("sj." + k, JSON.stringify(v));
  } catch {
    notice("Browser storage unavailable");
  }
}
function validConfig(c) {
  const p = products.find((x) => x.id === c?.product);
  return (
    p &&
    Object.hasOwn(c, "text") &&
    [
      ["metal", "metals"],
      ["size", "sizes"],
      ["gem", "gems"],
      ["shape", "shapes"],
      ["finish", "finishes"],
    ].every(([k, l]) => p[l].includes(c[k])) &&
    typeof c.text === "string" &&
    c.text.length <= 30 &&
    (p.engrave || !c.text)
  );
}
function configured(c) {
  const p = find(c.product),
    gross = +(
      p.non +
      p.net * (p.sizes.length === 1 ? 1 : +c.size / +p.sizes[0])
    ).toFixed(3);
  return {
    ...p,
    ...c,
    name:
      p.name +
      " · " +
      c.shape +
      " " +
      c.gem +
      " · " +
      c.size +
      " · " +
      c.finish +
      " " +
      c.text,
    base: p.id,
    gross,
    engraving: c.text ? 500 : 0,
  };
}
function load() {
  rates = read("rates", defaults);
  try {
    for (let k in defaults) units(rates[k], k === "tax" ? 100 : 100000);
  } catch {
    rates = { ...defaults };
  }
  const arr = (k) => {
    let a = read(k, []);
    return Array.isArray(a) ? a : [];
  };
  all = [...products, ...packages, ...gallery];
  saved = arr("saved").filter(
    (c, i, a) =>
      validConfig(c) &&
      Object.keys(c).every((k) =>
        [
          "id",
          "product",
          "metal",
          "size",
          "gem",
          "shape",
          "finish",
          "text",
        ].includes(k),
      ) &&
      typeof c.id === "string" &&
      /^C\d+$/.test(c.id) &&
      a.findIndex((x) => x?.id === c.id) === i,
  );
  all.push(...saved.map(configured));
  const ids = (k) => [...new Set(arr(k).filter((id) => find(id)))];
  favs = ids("favs");
  compare = ids("compare")
    .filter((id) => !id.startsWith("L"))
    .slice(0, 3);
  basket = {};
  for (let [id, q] of Object.entries(read("basket", {})))
    if (
      find(id) &&
      !id.startsWith("L") &&
      Number.isInteger(q) &&
      q > 0 &&
      fits({ ...basket, [id]: q })
    )
      basket[id] = q;
}
function fits(b) {
  let used = {};
  for (let [id, q] of Object.entries(b)) {
    const p = find(id);
    for (let [key, n] of Object.entries(p.items || { [p.base || id]: 1 }))
      if ((used[key] = (used[key] || 0) + q * n) > find(key).stock)
        return false;
  }
  return true;
}
function quote(p) {
  if (!p.items) return price({ ...p, gemRate: stone(p.gem).rate }, rates);
  const subtotal = Object.entries(p.items).reduce(
      (v, [id, q]) => v + quote(find(id)).total * q,
      0,
    ),
    discount = round(subtotal * p.discount, 100);
  return { subtotal, discount, total: subtotal - discount };
}
let timer;
function notice(s) {
  let el = $("#status");
  el.textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => (el.textContent = ""), 3500);
}
function counts() {
  $("#counts").textContent = Object.values(basket).reduce((a, b) => a + b, 0);
  $("#counts").parentElement.ariaLabel =
    "Enquiry basket " + $("#counts").textContent;
  $("#compare").hidden = !compare.length;
  $("#compare").textContent = "Compare (" + compare.length + ")";
  document.querySelectorAll("[data-act=fav]").forEach((b) => {
    if (!find(b.dataset.id)) return;
    b.textContent = favs.includes(b.dataset.id) ? "♥" : "♡";
    b.setAttribute("aria-label", "Favourite " + find(b.dataset.id).name);
    b.setAttribute("aria-pressed", favs.includes(b.dataset.id));
  });
}
function show(title, body, type = "", id = "") {
  modal = type;
  active = id;
  dlg.className = type;
  dlg.innerHTML = `<div class="row"><h2 id="dialogTitle">${esc(title)}</h2>${btn("Close ×", "close")}</div>${body}`;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  dlg.querySelector("button").focus();
  counts();
}
function shell() {
  const brand = link(
    0,
    '<img src="assets/logo.svg" alt="" width="47"><span>Saurabh<small>Jewels</small></span>',
    "brand",
  );
  $("header").innerHTML =
    `${brand}<nav>${[0, 2, 7, 9, 12, 1].map((i) => link(i, i === 2 ? "Collections" : titles[i], pages[i] === page ? "current" : "")).join("")}</nav><div class="tools">${btn(icon("search"), "search")}${btn(icon("heart"), "favourites")}${btn(icon("bag") + '<span id="counts"></span>', "basket")}${btn(icon("menu"), "menu")}</div>`;
  document
    .querySelectorAll(".tools button")
    .forEach(
      (b, i) =>
        (b.ariaLabel = ["Search", "Favourites", "Enquiry basket", "Menu"][i]),
    );
  $("footer").innerHTML =
    `${brand}<p>Ravet, Pune · Maharashtra, India</p><div class="row">${pages.map((_, i) => link(i)).join("")}</div><hr>Fictional showroom demonstration · AI concepts, not actual products or premises. All specifications, stock, people and INR estimates are illustrative. No certification, purchases or bookings.`;
  counts();
}
async function init() {
  let [p, g, b, t, l, s, r] = await Promise.all(
    [
      "jewellery",
      "gemstones",
      "bridal-packages",
      "gift-sets",
      "gallery",
      "staff",
      "testimonials",
    ].map((n) => fetch("assets/data/" + n + ".json").then((r) => r.json())),
  );
  products = p;
  gems = g;
  packages = [...b, ...t];
  gallery = l;
  team = s;
  reviews = r;
  load();
  shell();
  render();
  counts();
}
function render() {
  let i = pages.indexOf(page);
  main.innerHTML = i
    ? `<div class="wrap"><div class="crumb">${link(0)} / ${i >= 3 && i <= 8 ? link(2) + " / " : ""}${titles[i]}</div><h1>${titles[i]}</h1><div id="body"></div></div>`
    : "";
  (i === 0
    ? home
    : i === 1
      ? about
      : i <= 8
        ? catalogue
        : [custom, finder, estimator, album, appointment][i - 9])(i);
  counts();
}
window.addEventListener("storage", (e) => {
  const old = JSON.stringify(rates);
  load();
  counts();
  if (old !== JSON.stringify(rates)) {
    notice("Reference rates changed");
    if (page !== "appointment") render();
  }
  if (
    page === "appointment" &&
    ["sj.basket", "sj.rates", "sj.saved", null].includes(e.key)
  )
    prefill();
  if (page === "custom-design" && e.key === "sj.saved") render();
  if (dlg.open) {
    if (modal === "basket") drawer();
    else if (modal === "favourites") favorites();
    else dlg.close();
  }
});
