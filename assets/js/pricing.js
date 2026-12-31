const defaults = { gold: 7600, silver: 110, platinum: 3450, tax: 3 };
const metals = {
  "Yellow gold 18K": ["gold", 18, 24],
  "Yellow gold 22K": ["gold", 22, 24],
  "Rose gold 18K": ["gold", 18, 24],
  "White gold 18K": ["gold", 18, 24],
  "Silver 925": ["silver", 925, 1000],
  "Platinum 950": ["platinum", 950, 1000],
  "Pure gold 24K": ["gold", 1, 1],
};
function units(v, max = 1000000, f = 100) {
  if (
    !["number", "string"].includes(typeof v) ||
    !/^\d+(\.\d+)?$/.test(v) ||
    +v > max ||
    Math.abs(v * f - Math.round(v * f)) > 1e-6
  )
    throw Error(
      "Enter valid non-negative amounts within the indicated limits.",
    );
  return Math.round(v * f);
}
function round(n, d) {
  return Number((BigInt(n) * 2n + BigInt(d)) / (2n * BigInt(d)));
}
function weight(x, r) {
  const [key, a, b] = metals[x.metal],
    net = units(x.gross, 10000, 1000) - units(x.non, 10000, 1000);
  if (net < 0) throw Error("Non-metal weight exceeds gross weight.");
  const base = units(r[key], 100000);
  return {
    net: net / 1000,
    pure: (net * a) / b / 1000,
    rate: round(base * a, b),
    metalCost: round(BigInt(net * base) * BigInt(a), b * 1000),
  };
}
function price(x, r) {
  const w = weight(x, r),
    g = units(x.gemRate),
    m = units(x.making, x.method === "Percent" ? 100 : 1000000);
  const gemCost = {
    Fixed: () => g,
    "Per stone": () => g * units(x.qty, 1000, 1),
    "Per carat": () => round(g * units(x.ct, 1000), 100),
  }[x.basis]();
  const labour = {
    Fixed: () => m,
    Percent: () => round(w.metalCost * m, 10000),
    "Per gram": () => round(m * Math.round(w.net * 1000), 1000),
  }[x.method]();
  const engraving = units(x.engraving ?? 0),
    packaging = units(x.packaging ?? 0),
    discount = units(x.discount ?? 0);
  const subtotal = w.metalCost + gemCost + labour + engraving + packaging;
  if (discount > subtotal) throw Error("Discount exceeds subtotal.");
  const tax = round((subtotal - discount) * units(r.tax, 100), 10000);
  return {
    ...w,
    gemCost,
    labour,
    engraving,
    packaging,
    subtotal,
    discount,
    tax,
    total: subtotal - discount + tax,
  };
}
function exchange(x, r) {
  const w = weight(x, r),
    recoverable = round(w.metalCost * units(x.recovery, 100), 10000),
    deduction = units(x.deduction);
  if (deduction > recoverable)
    throw Error("Deduction exceeds recovered value.");
  return { ...w, recoverable, deduction, total: recoverable - deduction };
}
