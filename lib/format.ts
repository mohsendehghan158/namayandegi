const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => persianDigits[Number(d)]);
}

export function formatNumber(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "−" : "";
  const formatted = new Intl.NumberFormat("en-US").format(Math.abs(rounded));
  return sign + toPersianDigits(formatted).replace(/,/g, "٬");
}

export function formatRial(value: number): string {
  return formatNumber(value);
}

export function formatPercent(value: number): string {
  return `${toPersianDigits(value)}٪`;
}
