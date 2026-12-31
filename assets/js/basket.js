function change(id, d) {
  let q = (basket[id] || 0) + d;
  if (!fits({ ...basket, [id]: q })) {
    if (dlg.open)
      dlg
        .querySelector(".row")
        .insertAdjacentHTML(
          "afterend",
          '<p role="alert">Stock limit reached, including sets.</p>',
        );
    else notice("Stock limit reached");
    return;
  }
  if (q > 0) basket[id] = q;
  else delete basket[id];
  put("basket", basket);
  counts();
  drawer();
}
function basketTotal() {
  return Object.entries(basket).reduce(
    (n, [id, q]) => n + quote(find(id)).total * q,
    0,
  );
}
function summary() {
  return Object.entries(basket)
    .map(([id, q]) => {
      let p = find(id);
      return `${q} × ${id} ${p.name} ${p.metal || Object.keys(p.items).join(", ")} ${money(quote(p).total * q)}`;
    })
    .join("\n");
}
function drawer() {
  show(
    "Enquiry basket",
    Object.keys(basket).length
      ? Object.entries(basket)
          .map(([id, q]) => {
            let p = find(id),
              v = quote(p);
            return `<section><strong>${esc(p.name)}</strong><p>${q} × ${money(v.total)} = ${money(v.total * q)}</p>${p.items ? "Set savings " + money(v.discount * q) : ""}<div class="row">${btn("−", "minus", id)}${q}${btn("+", "add", id)}${btn("Remove", "remove", id)}</div>${link(11, "Estimate " + (p.items ? "set" : "item"), "", "?id=" + id)}</section>`;
          })
          .join("") +
          `<h3>Estimate ${money(basketTotal())}</h3>${link(13, "Request consultation", "dark")} ${btn("Clear all", "empty")}`
      : "Your basket is empty.",
    "basket",
  );
}
function favorites() {
  show(
    "Favourites",
    favs
      .map(find)
      .map(
        (p) =>
          `<div class="row">${heart(p)}${btn(esc(p.name), p.id.startsWith("L") ? "light" : "details", p.id)}</div>`,
      )
      .join("") || "Save a design with the heart button.",
    "favourites",
  );
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const { act, id } = b.dataset,
    p = find(id);
  switch (act) {
    case "menu":
      show("Explore", pages.map((_, i) => link(i)).join(""), "menu");
      break;
    case "search":
      show(
        "Search jewellery",
        `<form action="collections.html">${field("q", "Design, collection or occasion", "", "search", "autofocus")}<button class="dark">Search</button></form>`,
      );
      dlg.querySelector("input").focus();
      break;
    case "close":
      dlg.close();
      break;
    case "details":
      details(p);
      break;
    case "fav":
      favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
      put("favs", favs);
      counts();
      if (modal === "favourites" && dlg.open) favorites();
      break;
    case "favourites":
      favorites();
      break;
    case "compare":
      if (id && !compare.includes(id) && compare.length < 3) compare.push(id);
      put("compare", compare);
      comparison();
      if (compare.length === 3)
        dlg.insertAdjacentHTML(
          "beforeend",
          "<p>Three design limit. Remove one to add another.</p>",
        );
      break;
    case "uncompare":
      compare = id ? compare.filter((x) => x !== id) : [];
      put("compare", compare);
      comparison();
      break;
    case "basket":
      drawer();
      break;
    case "add":
      change(id, 1);
      break;
    case "minus":
      change(id, -1);
      break;
    case "remove":
      change(id, -basket[id]);
      break;
    case "empty":
      if (confirm("Clear your enquiry basket?")) {
        basket = {};
        put("basket", basket);
        drawer();
      }
      break;
    case "print":
      window.print();
      break;
    case "light":
      if (!slides.includes(p)) slides = gallery;
      light(p);
      break;
    case "prev":
      stepSlide(-1);
      break;
    case "next":
      stepSlide(1);
      break;
    case "zoom":
      dlg.querySelector("img").classList.toggle("zoom");
      break;
  }
  if (
    page === "appointment" &&
    ["add", "minus", "remove", "empty"].includes(act)
  )
    prefill();
});
let slides = [];
function album() {
  const cats = [...new Set(gallery.map((p) => p.category))];
  $("#body").innerHTML =
    `<p>Concept photography · imagined settings and showroom interiors.</p>${select("group", "Gallery category", ["", ...cats])}<div class="masonry"></div>`;
  const draw = () => {
    slides = gallery.filter(
      (p) => !$("select").value || p.category === $("select").value,
    );
    $(".masonry").innerHTML = slides
      .map((p) => btn(pic(p.id, p.name), "light", p.id))
      .join("");
  };
  $("select").onchange = draw;
  draw();
}
function stepSlide(d) {
  light(
    slides[
      (slides.findIndex((p) => p.id === active) + slides.length + d) %
        slides.length
    ],
  );
}
function light(p) {
  show(
    p.name,
    `<div class="viewer">${pic(p.id, p.name)}</div><div class="row center">${btn("Previous", "prev")}${slides.indexOf(p) + 1} / ${slides.length}${btn("Next", "next")}${btn("Zoom", "zoom")}${heart(p)}</div>`,
    "light",
    p.id,
  );
  let x;
  dlg.ontouchstart = (e) => (x = e.touches[0].clientX);
  dlg.ontouchend = (e) => {
    let d = x - e.changedTouches[0].clientX;
    if (modal === "light" && Math.abs(d) > 55) stepSlide(Math.sign(d));
  };
}
dlg.onkeydown = (e) => {
  if (modal === "light" && ["ArrowLeft", "ArrowRight"].includes(e.key))
    stepSlide(e.key === "ArrowLeft" ? -1 : 1);
};
