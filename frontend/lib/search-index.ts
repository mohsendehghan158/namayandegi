import { adminNav, portalNav } from "./nav";
import { adminDealers, adminOrders, adminProducts, orders, products } from "./mock";
import { quotes, taxInvoices, savedLists } from "./mock-features";

export type SearchEntry = {
  title: string;
  subtitle: string;
  href: string;
  group: string;
  /** Extra terms the entry should match on but that aren't shown. */
  keywords?: string;
};

function navEntries(
  groups: typeof portalNav,
  label: string
): SearchEntry[] {
  return groups.flatMap((g) =>
    g.items.map((i) => ({
      title: i.label,
      subtitle: g.label ? `${label} · ${g.label}` : label,
      href: i.href,
      group: "صفحه‌ها",
    }))
  );
}

/** Everything the ⌘K palette can jump to, for one side of the app. */
export function buildSearchIndex(app: "portal" | "admin"): SearchEntry[] {
  if (app === "portal") {
    return [
      ...navEntries(portalNav, "پرتال"),
      ...orders.map((o) => ({
        title: `سفارش ${o.id}`,
        subtitle: `${o.date} · ${o.payment}`,
        href: `/portal/orders/${o.slug}`,
        group: "سفارش‌ها",
        keywords: o.slug,
      })),
      ...products.map((p) => ({
        title: p.name,
        subtitle: `${p.sku} · ${p.group}`,
        href: p.variants > 1 ? `/portal/catalog/${p.sku}` : "/portal/catalog",
        group: "کالاها",
        keywords: p.sku,
      })),
      ...quotes
        .filter((q) => q.dealer === "نمایندگی البرز")
        .map((q) => ({
          title: `استعلام ${q.id}`,
          subtitle: `${q.createdAt} · ${q.lines.length} ردیف`,
          href: `/portal/quotes/${q.slug}`,
          group: "استعلام‌ها",
          keywords: q.slug,
        })),
      ...savedLists.map((l) => ({
        title: l.name,
        subtitle: `لیست خرید · ${l.items} قلم`,
        href: "/portal/lists",
        group: "لیست‌ها",
      })),
    ];
  }

  return [
    ...navEntries(adminNav, "پنل"),
    ...adminOrders.map((o) => ({
      title: `سفارش ${o.id}`,
      subtitle: `${o.dealer} · ${o.status}`,
      href: `/admin/orders/${o.slug}`,
      group: "سفارش‌ها",
      keywords: o.slug,
    })),
    ...adminDealers.map((d) => ({
      title: d.name,
      subtitle: `${d.id} · ${d.level} · ${d.province}`,
      href: `/admin/dealers/${d.id}`,
      group: "نمایندگان",
      keywords: d.id,
    })),
    ...adminProducts.map((p) => ({
      title: p.name,
      subtitle: `${p.sku} · ${p.group}`,
      href: `/admin/products/${p.sku}`,
      group: "کالاها",
      keywords: p.sku,
    })),
    ...quotes.map((q) => ({
      title: `استعلام ${q.id}`,
      subtitle: `${q.dealer} · ${q.createdAt}`,
      href: `/admin/quotes/${q.slug}`,
      group: "استعلام‌ها",
      keywords: q.slug,
    })),
    ...taxInvoices.map((t) => ({
      title: `صورتحساب ${t.id}`,
      subtitle: `${t.dealer} · ${t.issuedAt}`,
      href: "/admin/tax-invoices",
      group: "صورتحساب‌ها",
      keywords: `${t.slug} ${t.orderSlug}`,
    })),
  ];
}

// Arabic and Persian forms of the same letters are typed interchangeably;
// folding them keeps "کالا" findable when the user types "كالا".
const FOLD: Record<string, string> = {
  ي: "ی",
  ك: "ک",
  "٤": "۴",
  "٥": "۵",
  "٦": "۶",
  "ۀ": "ه",
  "ة": "ه",
  "ؤ": "و",
  "إ": "ا",
  "أ": "ا",
  "آ": "ا",
};

export function normalize(value: string): string {
  return value
    .replace(/[يك٤٥٦ۀةؤإأآ]/g, (c) => FOLD[c] ?? c)
    .replace(/‌/g, " ") // zero-width non-joiner
    .toLowerCase()
    .trim();
}

export function searchEntries(
  index: SearchEntry[],
  query: string
): SearchEntry[] {
  const q = normalize(query);
  if (!q) return index.slice(0, 8);

  return index
    .map((entry) => {
      const haystack = normalize(
        `${entry.title} ${entry.subtitle} ${entry.keywords ?? ""}`
      );
      const at = haystack.indexOf(q);
      if (at === -1) return null;
      // Prefer matches at the start of the title.
      const score = normalize(entry.title).startsWith(q) ? 0 : at + 1;
      return { entry, score };
    })
    .filter((r): r is { entry: SearchEntry; score: number } => r !== null)
    .sort((a, b) => a.score - b.score)
    .slice(0, 12)
    .map((r) => r.entry);
}
