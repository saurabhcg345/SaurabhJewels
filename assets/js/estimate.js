const weighed = (x, old = false) =>
  select(
    "metal",
    "Metal and purity",
    Object.keys(metals).slice(0, old ? 7 : 6),
    x.metal,
  ) +
  ["gross", "non"]
    .map((k, i) =>
      field(
        k,
        i ? "Non-metal g" : "Gross g",
        x[k] ?? (i ? 0 : 10),
        "number",
        'min="0" max="10000" step=".001" required',
      ),
    )
    .join("");
function estimator() {
  let p = find(params.get("id")),
    scenarios = [],
    used = false;
  if (!p?.metal && !p?.items) p = null;
  $("#body").innerHTML =
    `<p>Illustrative pure metal rates in ₹ per gram. Changes apply across this browser. Tax applies to the whole discounted subtotal. These assumptions are neither live rates nor tax guidance.</p><form id="rates" class="fields">${Object.keys(
      defaults,
    )
      .map((k, i) =>
        field(
          k,
          ["24K gold", "Pure silver", "Pure platinum", "Tax %"][i],
          rates[k],
          "number",
          `min="0" step=".01" max="${i === 3 ? 100 : 100000}" required`,
        ),
      )
      .join(
        "",
      )}<button class="dark">Apply rates</button></form><div id="set"></div><h2>New piece</h2><label>Import a saved configuration<select id="import"><option value="">Choose design</option>${saved.map((c) => `<option value="${c.id}">${esc(find(c.id).name)}</option>`).join("")}</select></label><div class="split"><form id="calc" class="fields"></form><div id="result"></div></div><div id="scenarios" class="grid"></div><h2>Old jewellery exchange</h2><p>Declared purity uses the pure rates above. Stones receive no credit. Physical inspection and purity assessment are essential. No buyback offer or appraisal.</p><form id="old" class="fields">${weighed({}, true)}${field("recovery", "Recovery %", 90, "number", 'min="0" max="100" required step=".01"')}${field("deduction", "Processing ₹", 0)}</form><div id="recovered"></div>`;
  const calc = $("#calc"),
    old = $("#old");
  function fill(x = {}) {
    calc.innerHTML =
      weighed(x) +
      select(
        "basis",
        "Gem pricing",
        ["Fixed", "Per carat", "Per stone"],
        x.basis,
      ) +
      field("gemRate", "Gem price ₹", x.gem ? stone(x.gem).rate : 0) +
      field(
        "ct",
        "Carats",
        x.ct ?? 1,
        "number",
        'min="0" max="1000" step=".01" required',
      ) +
      field(
        "qty",
        "Stone count",
        x.qty ?? 1,
        "number",
        'min="0" max="1000" required',
      ) +
      select("method", "Making", ["Fixed", "Per gram", "Percent"], x.method) +
      field("making", "Making ₹ or %", x.making ?? 500) +
      field("engraving", "Engraving ₹", x.engraving ?? 0) +
      field("packaging", "Packaging ₹", 0) +
      field("discount", "Discount ₹", 0);
    draw();
  }
  function recover() {
    credit = 0;
    try {
      const v = exchange(values(old), rates);
      credit = used ? v.total : 0;
      $("#recovered").innerHTML =
        table({
          "Net g": v.net,
          "Pure g": +v.pure.toFixed(6),
          Recovered: money(v.recoverable),
          Deduction: money(v.deduction),
          Exchange: money(v.total),
        }) + btn(used ? "Remove credit" : "Apply credit", "credit");
    } catch (e) {
      $("#recovered").textContent = e.message;
    }
    draw();
  }
  function draw() {
    if (p?.items)
      $("#set").innerHTML =
        `<h2>${p.name}</h2>${table(specs(p))}${btn("Add to enquiry", "add", p.id)}`;
    let x = values(calc);
    for (let k of ["ct", "qty"])
      calc.elements[k].parentElement.hidden =
        x.basis !== (k === "ct" ? "Per carat" : "Per stone");
    try {
      const v = price(x, rates),
        due = Math.max(0, v.total - credit);
      $("#result").innerHTML =
        (p?.metal ? `<p>Based on ${esc(p.name)}</p>` : "") +
        breakdown(v) +
        `<h3>After ${money(Math.min(v.total, credit))} credit · ${money(due)}</h3><div class="row">${btn("Reset", "reset")}${btn("Print / PDF", "print")}${btn("Compare scenario", "scenario")}${link(13, "Enquire", "dark", "?" + new URLSearchParams({ ...x, ...(used ? Object.fromEntries(Object.entries(values(old)).map(([k, v]) => ["old" + k, v])) : {}), source: p?.metal ? p.id : "" }))}</div>`;
    } catch (e) {
      $("#result").textContent = e.message;
      $("#result").insertAdjacentHTML("beforeend", btn("Reset", "reset"));
    }
  }
  $("#rates").onsubmit = (e) => {
    e.preventDefault();
    rates = values(e.target);
    put("rates", rates);
    notice("Rates updated across all designs");
    recover();
  };
  calc.onsubmit = old.onsubmit = (e) => e.preventDefault();
  calc.oninput = draw;
  old.oninput = recover;
  $("#import").onchange = (e) => {
    p = find(e.target.value);
    $("#set").innerHTML = "";
    fill(p || {});
  };
  $("#body").onclick = (e) => {
    switch (e.target.dataset.act) {
      case "reset":
        p = null;
        used = false;
        $("#set").innerHTML = "";
        $("#import").value = "";
        old.reset();
        fill();
        recover();
        break;
      case "credit":
        used = !used;
        recover();
        break;
      case "scenario":
        if (scenarios.length === 3) return notice("Three scenarios maximum");
        scenarios.push(
          `<section>${values(calc).metal} · ${values(calc).gross} g${breakdown(price(values(calc), rates))}Credit available ${money(credit)}</section>`,
        );
        $("#scenarios").innerHTML =
          scenarios.join("") + btn("Clear scenarios", "clearScenarios");
        break;
      case "clearScenarios":
        scenarios = [];
        $("#scenarios").innerHTML = "";
    }
  };
  fill(p?.metal ? p : {});
  recover();
}
function estimateText() {
  if (!params.has("gross")) return "";
  try {
    let x = Object.fromEntries(params),
      v = price(x, rates);
    let old = Object.fromEntries(
      Object.entries(x)
        .filter(([k]) => k.startsWith("old"))
        .map(([k, v]) => [k.slice(3), v]),
    );
    const c = old.metal ? exchange(old, rates).total : 0;
    return `${find(x.source)?.name || "Estimate"} · ${x.metal} · ${v.net} g net · ${money(v.total)} less ${money(Math.min(c, v.total))} exchange = ${money(Math.max(0, v.total - c))}`;
  } catch {
    return "Invalid estimate. Please recalculate.";
  }
}
function prefill() {
  $("#draft").replaceChildren();
  $("#selection").value = summary();
  $("#configuration").value = Object.keys(basket)
    .map(find)
    .filter((p) => p.base)
    .map((p) => p.name + " " + p.metal)
    .join("\n");
  $("#estimate").value = estimateText();
}
function ist() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const x = Object.fromEntries(parts.map((a) => [a.type, a.value]));
  return `${x.year}-${x.month}-${x.day}T${x.hour}:${x.minute}`;
}
function appointment() {
  $("#body").innerHTML =
    `<p>Ravet, Pune · Daily 10 am – 7 pm IST. This demo prepares a draft for showroom@example.invalid, a non-deliverable address. No booking, delivery or personal form storage.</p><form class="fields" autocomplete="off">${select("type", "Enquiry", ["Jewellery purchase", "Bridal consultation", "Custom jewellery design", "Gift selection", "Exchange valuation", "General showroom enquiry"])}${field("customer", "Customer name", "", "text", 'required maxlength="80" pattern=".*\\S.*"')}${field("email", "Email", "", "email", 'required maxlength="120" pattern=".+@.+[.].+"')}${field("mobile", "Indian mobile", "", "tel", 'required pattern="(?:\\+91)?[6-9][0-9]{9}" placeholder="10 digits or +91 prefix"')}${["selection", "configuration", "estimate"].map((k, i) => `<label>${["Selected jewellery", "Configuration summary", "Price estimate"][i]}<textarea id="${k}" name="${k}" maxlength="2000"></textarea></label>`).join("")}${field("date", "Preferred date", "", "date", `required min="${ist().slice(0, 10)}"`)}${field("time", "Preferred time IST", "", "time", 'required min="10:00" max="19:00"')}${field("budget", "Budget ₹", "", "number", 'min="0" max="100000000"')}${choices("occasion", "Occasion")}<label>Additional requirements<textarea maxlength="800" name="notes"></textarea></label><button class="dark">Prepare email draft</button></form><div role="status" id="draft"></div>`;
  prefill();
  $("form").oninput = () => $("#draft").replaceChildren();
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const v = values(e.target);
    if (v.date + "T" + v.time <= ist())
      return ($("#draft").textContent = "Choose a future time in India.");
    let a = document.createElement("a");
    a.href =
      "mailto:showroom@example.invalid?subject=" +
      encodeURIComponent(v.type) +
      "&body=" +
      encodeURIComponent(
        Object.entries(v)
          .map(([k, v]) => k + " — " + v)
          .join("\r\n"),
      );
    a.textContent = "Open draft in mail app · nothing sent";
    $("#draft").replaceChildren(a);
  };
}
