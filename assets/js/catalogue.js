const photo = (p) => p.photo || Object.keys(p.items)[0];
const heart = (p) => btn("♡", "fav", p.id, "heart");
const actions = (p) =>
  `<div class="row">${p.items ? "" : link(9, "Customize", "", "?id=" + p.id)}${btn("Compare", "compare", p.id)}${btn("Add to enquiry", "add", p.id, "dark")}</div>`;
function card(p, extra = "") {
  return `<article>${pic(photo(p), p.name)}${heart(p)}<section>${extra}<small>${p.metal || p.occasion + " · Set"}</small><h3>${esc(p.name)}</h3><p>${money(quote(p).total)} ${btn("View details", "details", p.id)}</p>${actions(p)}</section></article>`;
}
const cards = (a) =>
  `<div class="grid">${a.map((p) => card(p)).join("")}</div>`;
function specs(p) {
  if (p.items)
    return {
      Contents: Object.entries(p.items)
        .map(
          ([id, q]) =>
            `${find(id).name} × ${q} · ${money(quote(find(id)).total * q)}`,
        )
        .join(", "),
      "Individual total": money(quote(p).subtotal),
      Savings: money(quote(p).discount),
      Occasion: p.occasion,
      Total: money(quote(p).total),
    };
  return {
    "Metal & purity": p.metal,
    Gross: p.gross + " g",
    "Non-metal": p.non + " g",
    Net: quote(p).net + " g",
    Gemstone: `${p.qty} × ${p.gem} (${stone(p.gem).origin}), ${p.ct} ct total · ${money(stone(p.gem).rate * 100)} ${p.basis}`,
    Making: p.making + " " + p.method,
    Sizes: p.sizes.join(", "),
    Options: [
      ...p.metals,
      ...p.gems,
      ...p.finishes,
      ...p.shapes,
      p.engrave ? "Engraving" : "",
    ].join(" · "),
    Occasion: p.occasion.join(", "),
    Total: money(quote(p).total),
  };
}
function table(rows) {
  return `<table>${Object.entries(rows)
    .map(
      ([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`,
    )
    .join("")}</table>`;
}
function details(p) {
  show(
    p.name,
    `<div class="split"><div>${pic(photo(p), p.name)}${p.detail ? pic(p.detail, "Concept detail of " + p.name) : ""}</div><div>${p.id} · ${esc(p.description || p.occasion)}${table(specs(p))}${actions(p)}</div></div><small>AI illustrations may differ from specifications. Fictional estimates.</small>`,
  );
}
function comparison() {
  const a = compare.map(find),
    keys = [...new Set(a.flatMap((p) => Object.keys(specs(p))))];
  show(
    "Compare designs",
    a.length
      ? `<div class="scroll"><table><tr><th>Design</th>${a.map((p) => `<th>${esc(p.name)} ${btn("Remove", "uncompare", p.id)}</th>`).join("")}</tr>${keys.map((k) => `<tr><th>${k}</th>${a.map((p) => `<td>${esc(specs(p)[k] ?? "N/A")}</td>`).join("")}</tr>`).join("")}</table></div>${btn("Clear all", "uncompare")}${btn("Print", "print")}`
      : "No designs selected.",
  );
}
const unique = (k) => [...new Set(products.flatMap((p) => p[k]))];
const choices = (key, label, k = key) => select(key, label, ["", ...unique(k)]);
function catalogue(i) {
  const cat = cats[i - 3],
    list = products.filter((p) => !cat || p.category === cat);
  $("#body").innerHTML =
    `<div class="row">${cats.map((c, j) => link(j + 3)).join("")}${link(10, "Find my piece", "dark")}</div><form id="filters"><div class="row">${field("q", "Search designs, collections and more", "", "search", 'maxlength="100"')}${select("sort", "Sort by", ["Featured", "Price ↑", "Price ↓", "Name", "Net weight"])}${btn("Clear filters", "clear")}</div><details><summary>Refine selection</summary><div class="fields">${cat ? "" : choices("category", "Category")}${choices("type", "Metal")}${choices("purity", "Purity")}${choices("gem", "Gemstone")}${choices("style", "Style")}${choices("occasion", "Occasion")}${choices("sizes", "Size")}${["Min price", "Max price", "Min weight", "Max weight"].map((n, j) => field(["min", "max", "low", "high"][j], n, "", "number", 'min="0" step="any"')).join("")}</div></details></form><h2>Designs</h2><div id="results"></div><h2>Bridal packages & gift sets</h2><details><summary>Explore all 27 sets</summary>${cards(packages)}</details>`;
  const f = $("#filters");
  for (let el of f.elements) {
    let v = params.get(el.name);
    if (
      v &&
      (el.type === "search" ||
        (el.type === "number" && +v >= 0) ||
        (el.options && [...el.options].some((o) => o.value === v)))
    )
      el.value = v.slice(0, 100);
  }
  function draw(n = 1) {
    let x = values(f),
      a = list.filter((p) => {
        let total = quote(p).total / 100;
        return (
          [
            p.name,
            p.collection,
            p.category,
            ...p.tags,
            p.metal,
            p.gem,
            ...p.occasion,
            p.style,
            p.id,
          ]
            .join(" ")
            .toLowerCase()
            .includes(x.q.trim().toLowerCase()) &&
          [
            "category",
            "type",
            "purity",
            "gem",
            "style",
            "occasion",
            "sizes",
          ].every((k) => !x[k] || [].concat(p[k]).includes(x[k])) &&
          total >= +x.min &&
          total <= (x.max || Infinity) &&
          p.net >= +x.low &&
          p.net <= (x.high || Infinity)
        );
      });
    a.sort(
      (l, r) =>
        [
          +r.featured - +l.featured,
          quote(l).total - quote(r).total,
          quote(r).total - quote(l).total,
          l.name.localeCompare(r.name),
          l.net - r.net,
        ][f.elements.sort.selectedIndex],
    );
    let last = Math.ceil(a.length / 12);
    if (!Number.isInteger(n) || n < 1 || n > last) n = 1;
    $("#results").innerHTML =
      `<p role="status">${a.length} designs · Illustrative INR ${link(11, "Edit rates")}</p>` +
      (a.length
        ? cards(a.slice(12 * n - 12, 12 * n)) +
          `<div class="row center">${n > 1 ? btn("Previous", "paginate", n - 1) : ""}${n} / ${last}${n < last ? btn("Next", "paginate", n + 1) : ""}</div>`
        : "No matches. Try clearing your filters.");
    history.replaceState(
      null,
      "",
      "?" +
        new URLSearchParams({
          ...Object.fromEntries(Object.entries(x).filter(([k, v]) => v)),
          page: n,
        }),
    );
    counts();
  }
  f.oninput = () => draw();
  f.onsubmit = (e) => e.preventDefault();
  f.querySelector("button").onclick = () => {
    f.reset();
    draw();
  };
  $("#results").onclick = (e) => {
    if (e.target.dataset.act === "paginate") {
      draw(+e.target.dataset.id);
      $("#results").scrollIntoView();
    }
  };
  draw(+params.get("page"));
}
function rank(x) {
  return products
    .filter(
      (p) =>
        (!x.category || p.category === x.category) &&
        (!x.type || p.type === x.type) &&
        (!x.budget || quote(p).total <= units(x.budget, 100000000)),
    )
    .map((p) => {
      let reasons = ["gem", "style", "occasion"]
        .filter((k) => x[k] && [].concat(p[k]).includes(x[k]))
        .map((k) => x[k]);
      if (x.weight === (p.net <= 10 ? "Light" : "Substantial"))
        reasons.push(x.weight);
      if (x.custom && p.engrave) reasons.push("Engravable");
      if (
        x.for === "Gift" &&
        packages.some((b) => b.id.startsWith("P") && p.id in b.items)
      )
        reasons.push("Gift set option");
      return { p, reasons, score: 40 + 10 * reasons.length };
    })
    .sort((a, b) => b.score - a.score);
}
function finder() {
  $("#body").innerHTML =
    `<p>Budget, category and metal are mandatory when chosen. Each eligible design starts at 40 points. Add 10 each for gemstone, style, occasion, weight (light ≤ 10 g), requested engraving and gift set availability for gifts. Self has no bonus.</p><form class="fields">${field("budget", "Maximum INR", "", "number", 'min="0" max="100000000" step=".01"')}${choices("category", "Category")}${choices("type", "Metal")}${choices("gem", "Gemstone")}${choices("occasion", "Occasion")}${choices("style", "Style")}${select("weight", "Net weight", ["", "Light", "Substantial"])}${select("for", "Recipient", ["", "Self", "Gift"])}${select("custom", "Personalisation", ["", "Engraving"])}<button class="dark">Find jewellery</button></form><h2>Recommendations</h2><div id="matches" class="grid"></div>`;
  $("form").onsubmit = (e) => {
    e.preventDefault();
    $("#matches").innerHTML =
      rank(values(e.target))
        .slice(0, 9)
        .map(({ p, reasons, score }) =>
          card(p, `<p>${score}/100 · Meets limits ${reasons.join(" · ")}</p>`),
        )
        .join("") || "No designs meet these limits.";
    counts();
  };
}
