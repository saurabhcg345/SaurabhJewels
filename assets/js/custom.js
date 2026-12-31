function breakdown(v) {
  return `<p>Illustrative · non-binding</p>${table({ "Rate / g": money(v.rate), "Net grams": v.net, Metal: money(v.metalCost), Gemstones: money(v.gemCost), Making: money(v.labour), Engraving: money(v.engraving), Packaging: money(v.packaging), Subtotal: money(v.subtotal), Discount: money(v.discount), ["Tax " + rates.tax + "%"]: money(v.tax), Total: money(v.total) })}<div class="bar">${[v.metalCost, v.gemCost, v.labour, v.engraving + v.packaging, v.tax].map((n, i) => `<span style="width:${(n / (v.subtotal + v.tax || 1)) * 100}%;background:${["#ae8023", "#064e3b", "#222", "#ad7160", "#897791"][i]}"></span>`).join("")}</div><small>Before discount · metal / gems / making / extras / tax</small>`;
}
function custom() {
  const start = find(params.get("id"));
  $("#body").innerHTML =
    `<div class="split"><div><label>Design<select id="design">${products.map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}</select></label><form class="fields"></form><div id="scheme"></div></div><div id="cost"></div></div><h2>Saved designs</h2><div id="saved"></div><h2>Size guide</h2><p>Use measured dimensions. Conventions vary across designs and manufacturers. For a reliable fit, consult a professional.</p><div class="fields">${select("measure", "Measurement", ["Ring diameter mm", "Ring circumference mm", "Bracelet circumference cm", "Bangle diameter mm", "Necklace cm", "Necklace inches"])}${field("length", "Measured value", 17, "number", 'required min=".01" max="300" step=".01"')}</div><p id="fit"></p>`;
  const f = $("form"),
    d = $("#design");
  function setup(p, c = {}) {
    d.value = p.id;
    f.innerHTML =
      select("metal", "Metal and purity", p.metals, c.metal) +
      select("gem", "Gemstone", p.gems, c.gem) +
      select("shape", "Shape", p.shapes, c.shape) +
      select(
        "size",
        [
          "Ring Ø mm",
          "Length cm",
          "Size",
          p.tags[0] === "Bangle" ? "Inner Ø mm" : "Circumference cm",
          "Length cm",
          "Ring Ø mm",
        ][cats.indexOf(p.category)],
        p.sizes,
        c.size,
      ) +
      select("finish", "Finish", p.finishes, c.finish) +
      (p.engrave
        ? field("text", "Engraving · ₹500", c.text, "text", 'maxlength="30"')
        : "");
    draw();
  }
  function config() {
    return { product: d.value, text: "", ...values(f) };
  }
  function draw() {
    const c = config();
    if (!validConfig(c)) return;
    const p = configured(c),
      k = cats.indexOf(p.category),
      color = c.metal.startsWith("Yellow")
        ? "#d4af37"
        : c.metal.startsWith("Rose")
          ? "#d28a75"
          : "#ddd";
    const gem = `<path fill="${stone(c.gem).color}" stroke="${color}" stroke-width="4" d="${c.shape === "Pear" ? "M0 -32 Q46 22 0 26 Q-46 22 0 -32Z" : c.shape === "Round" ? "M-21 0A21 21 0 1 0 21 0A21 21 0 1 0 -21 0" : "M-17 0A17 26 0 1 0 17 0A17 26 0 1 0 -17 0"}"/>`;
    $("#scheme").innerHTML =
      `<svg viewBox="0 0 360 220" role="img" aria-label="Schematic ${p.category}"><g fill="none" stroke="${color}" stroke-width="${[10, 3, 5, 15, 12, 22][k]}" opacity="${c.finish === "Satin" ? 0.75 : 1}">${[1, 4].includes(k) ? '<path d="M30 0 Q180 320 330 0"/>' : k === 2 ? '<path d="M115 45v70M245 45v70"/>' : `<ellipse cx="180" cy="117" rx="${k === 3 ? 125 : 73}" ry="73"/>`}</g>${(k ===
      2
        ? [
            [115, 115],
            [245, 115],
          ]
        : [[180, [1, 4].includes(k) ? 160 : 44]]
      )
        .map(([x, y]) => `<g transform="translate(${x} ${y})">${gem}</g>`)
        .join("")}</svg>Schematic only · ${stone(c.gem).origin} ${c.gem}`;
    $("#cost").innerHTML =
      `<h2>${esc(p.name)}</h2>${c.metal} · ${c.finish}${breakdown(quote(p))}<div class="row">${btn("Reset", "reset")}${btn("Save", "save")}${btn("Print", "print")}${btn("Estimate", "estimate")}${btn("Add to enquiry", "send", "", "dark")}</div>`;
  }
  function list() {
    $("#saved").innerHTML =
      saved
        .map(
          (c) =>
            `<div class="row">${esc(find(c.id).name)} · ${c.metal} · ${money(quote(find(c.id)).total)} ${heart(c)}${btn("Restore", "restore", c.id)}${btn("Delete", "delete", c.id)}</div>`,
        )
        .join("") || "No saved designs.";
    counts();
  }
  f.oninput = draw;
  f.onsubmit = (e) => e.preventDefault();
  d.onchange = () => setup(find(d.value));
  $("#body").onclick = (e) => {
    const { act, id } = e.target.dataset;
    if (act === "restore") {
      let c = saved.find((x) => x.id === id);
      if (c) setup(find(c.product), c);
    }
    if (act === "delete") {
      if (
        basket[id] &&
        !confirm("Also remove this design from the enquiry basket?")
      )
        return;
      saved = saved.filter((c) => c.id !== id);
      put("saved", saved);
      load();
      put("basket", basket);
      put("favs", favs);
      put("compare", compare);
      list();
    }
    if (act === "reset") setup(find(d.value));
    if (["save", "send", "estimate"].includes(act)) {
      const c = config();
      if (!validConfig(c)) return;
      let item = saved.find((s) => Object.keys(c).every((k) => s[k] === c[k]));
      if (!item) {
        item = { ...c, id: "C" + Date.now() };
        saved.push(item);
        put("saved", saved);
        load();
        list();
      }
      if (act === "send") change(item.id, 1);
      else if (act === "estimate")
        location.href = "price-estimator.html?id=" + item.id;
      else notice("Design saved");
    }
  };
  setup(
    start?.base ? find(start.base) : start?.sizes ? start : products[0],
    start?.base ? start : {},
  );
  list();
  function measure() {
    let i = $("[name=measure]").selectedIndex,
      x = $("[name=length]"),
      v = +x.value,
      n = i === 1 ? v / Math.PI : i === 5 ? v * 2.54 : v;
    let a = [
      [15, 16, 17, 18, 19, 20, 21],
      [16, 18, 20],
      [56, 60, 64],
      [40, 45, 50],
    ][[0, 0, 1, 2, 3, 3][i]];
    $("#fit").textContent = !x.checkValidity()
      ? "Enter a positive measurement up to 300."
      : (i < 2
          ? `Ø ${n.toFixed(2)} mm · ${(n * Math.PI).toFixed(2)} mm around`
          : i === 3
            ? `${(n * Math.PI).toFixed(2)} mm around`
            : `${n.toFixed(2)} cm · ${(n / 2.54).toFixed(2)} inches`) +
        (n < a[0] - 0.5 || n > a.at(-1) + 0.5
          ? " · Outside guide range"
          : ` · Nearest ${i < 2 || i === 3 ? "diameter" : "length"} ${a.sort((x, y) => Math.abs(n - x) - Math.abs(n - y))[0]} ${i < 2 || i === 3 ? "mm" : "cm"}`);
  }
  $("[name=measure]").onchange = $("[name=length]").oninput = measure;
  measure();
}
