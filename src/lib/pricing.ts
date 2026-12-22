// Variant price logic: quantity options (30ml/100ml, 250g/1kg) scale price; refills cost less.
export function variantPrice(base: number, variants: { name: string; options: string[] }[], sel: string[]): number {
  let price = base;
  variants.forEach((v, i) => {
    const qty = (o: string) => { const m = o.toLowerCase().match(/([0-9.]+)\s*(ml|g|kg|l)\b/); if (!m) return null;
      let n = parseFloat(m[1]); if (m[2] === "kg" || m[2] === "l") n *= 1000; return n; };
    const baseQty = qty(v.options[0]); const selQty = qty(sel[i] || "");
    if (baseQty && selQty && selQty !== baseQty) price = price * Math.pow(selQty / baseQty, 0.85);
    if (/refill/i.test(sel[i] || "")) price = price * 0.75;
  });
  return Math.round(price);
}

