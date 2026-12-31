const consult = () =>
  `<section class="end"><small>Ravet · Pune</small><h2>Let’s find your piece</h2>${link(13, "Request a consultation", "dark")}</section>`;
const feature = (id, title, body, i, label) =>
  `<section class="feature">${pic(id, title)}<div><small>Saurabh Jewels</small><h2>${title}</h2><p>${body}</p>${link(i, label + "  →")}</div></section>`;
function home() {
  main.innerHTML = `<section class="hero"><div><small>Fine jewellery &nbsp; · &nbsp; Pune</small><h1>Timeless Beauty.<br><em>Eternal Elegance.</em></h1><p>Discover fine jewellery inspired by Indian heritage, crafted for the moments you hold dear.</p><div class="row">${link(2, "Explore Collections &nbsp; →", "gold")}${link(9, "Design Your Jewellery", "outline")}</div></div></section>
 <div class="wrap home"><section class="heading"><small>The jewellery edit</small><h2>Shop by Category</h2></section><div class="categories">${cats.map((n, i) => link(i + 3, pic(products[i * 20 + [0, 3, 1, 2, 0, 3][i]].id, "") + n)).join("")}</div>
 ${feature("L1", "The bridal collection", "Layered necklaces, luminous drops and a touch of colour for your wedding day.", 7, "Discover bridal")}
 <h2>Featured designs</h2>${cards(products.filter((p) => p.featured))}
 ${feature("L5", "Modern silhouettes", "Clean lines and understated pieces for everyday wear.", 2, "Browse contemporary").replace("collections.html", "collections.html?style=Contemporary")}
 ${feature("L16", "For him", "A collection of sculpted signets with distinctive settings.", 8, "Explore men’s jewellery")}
 <section class="split"><div><h2>Make it yours</h2><p>Choose a stone, try a finish and add an engraving.</p>${link(9, "Start designing →")}</div><div><h2>Gold by weight</h2>${field("grams", "18K net grams", 5, "number", 'min="0" max="10000" step=".001"')}<p id="preview"></p>${link(11, "Estimate a piece →")}</div></section>
 ${feature("L8", "The art of setting", "Discover how metal, stone and proportion come together.", 1, "Our philosophy")}
 <h2>${link(12, "Inside the gallery  →")}</h2><div class="grid">${[12, 14, 15].map((i) => link(12, pic("L" + i, gallery[i].name))).join("")}</div>
 <h2>Stories <small>Fictional testimonials</small></h2><div class="grid">${reviews
   .slice(0, 3)
   .map((x) => `<blockquote>“${x.name}”</blockquote>`)
   .join("")}</div>
 <h2>Frequently asked questions</h2>${[
   [
     "Can I buy online?",
     "This showroom is a demonstration. The basket prepares a consultation enquiry only.",
   ],
   [
     "Are prices live?",
     "No. Edit the illustrative metal and tax assumptions in the price estimator.",
   ],
   [
     "Which size should I choose?",
     link(9, "Use the size guide") + " and arrange professional fitting.",
   ],
   [
     "Where should I begin?",
     link(10, "Try the jewellery finder") +
       " for suggestions within your budget.",
   ],
 ]
   .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
   .join("")}${consult()}</div>`;
  let input = $("[name=grams]");
  input.oninput = () => {
    $("#preview").textContent =
      input.value && input.checkValidity()
        ? money(
            weight(
              { gross: input.value, non: 0, metal: "Yellow gold 18K" },
              rates,
            ).metalCost,
          ) + " · illustrative metal only"
        : "Enter a valid weight";
  };
  input.oninput();
}
function about() {
  $("#body").innerHTML =
    feature(
      "L9",
      "From sketch to setting",
      "Our Ravet showroom concept pairs the intricate rhythms of Indian ornament with quiet contemporary lines. Begin with proportion, then consider how the setting frames the stone.",
      9,
      "Explore the studio",
    ) +
    `<h2>Understanding your jewellery</h2><h3>Karat and carat</h3><p>18K gold contains 18 parts gold in 24. Sterling silver is 92.5% silver. A carat measures gemstone weight and equals 0.2 grams.</p><h3>Reading an estimate</h3><p>Gross includes the whole piece. Subtract stones and other non-metal components to find net metal weight. Here, making is a flat fee, a rate per net gram or a percentage of metal value.</p><h3>Stones and care</h3><p>Natural diamonds form in the earth. Laboratory-grown diamonds grow in controlled conditions. Imitations resemble a stone but are a different material. Request independent checks of identity and purity. Store pieces separately, avoid chemical exposure and seek specialist advice before cleaning delicate settings. Professional fitting helps account for differences in band width and shape.</p><h2>Concept team</h2>${team.map((s) => s.name).join(" · ")}${consult()}`;
}
init().catch((e) => {
  main.textContent =
    "Unable to load the showroom. Serve this folder over HTTP.";
  console.error(e);
});
