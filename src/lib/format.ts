const aud = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatPrice(cents: number) {
  return aud.format(cents / 100);
}

/** "1,299.50" -> 129950 */
export function dollarsToCents(value: string) {
  return Math.round(Number(value.replace(/[^0-9.]/g, "")) * 100);
}

export function centsToDollars(cents: number | null | undefined) {
  if (cents == null) return "";
  return (cents / 100).toFixed(2).replace(/\.00$/, "");
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Digits only, for wa.me links. Converts a leading Australian 0 to 61. */
export function whatsappNumber(raw: string) {
  const digits = raw.replace(/\D/g, "");
  return digits.startsWith("0") ? `61${digits.slice(1)}` : digits;
}

export function whatsappLink(raw: string, text: string) {
  return `https://wa.me/${whatsappNumber(raw)}?text=${encodeURIComponent(text)}`;
}

export function telLink(raw: string) {
  return `tel:${raw.replace(/[^0-9+]/g, "")}`;
}
