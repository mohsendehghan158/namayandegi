import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Thread } from "@/components/ui/Thread";
import { KV, Split, HLine, Placeholder } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import {
  findQuote,
  quotes,
  quoteStatusLabel,
  quoteStatusTone,
} from "@/lib/mock-features";
import { adminDealers } from "@/lib/mock";

export const dynamicParams = false;

export function generateStaticParams() {
  return quotes.map((q) => ({ id: q.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const quote = findQuote(id);
  return { title: quote ? `استعلام ${quote.id}` : "استعلام یافت نشد" };
}

export default async function AdminQuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quote = findQuote(id);
  if (!quote) notFound();

  const dealer = adminDealers.find((d) => d.name === quote.dealer);
  const open = quote.status === "submitted" || quote.status === "negotiating";

  return (
    <>
      <PageHeader
        title={
          <>
            استعلام <span className="num">{quote.id}</span>
          </>
        }
        subtitle={`${quote.dealer} · ثبت ${quote.createdAt}`}
        actions={
          <>
            <Button href="/admin/quotes">بازگشت</Button>
            <Button>رد استعلام</Button>
            <Button variant="primary">ارسال پیشنهاد</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-3.5">
          <Card padded={false}>
            <TableWrap caption={`قیمت‌گذاری اقلام استعلام ${quote.id}`}>
              <Thead>
                <Tr>
                  <Th>کالا</Th>
                  <Th>کد</Th>
                  <Th>تعداد</Th>
                  <Th>قیمت لیست</Th>
                  <Th>کف مجاز</Th>
                  <Th>قیمت پیشنهادی</Th>
                  <Th>حاشیه</Th>
                </Tr>
              </Thead>
              <Tbody>
                {quote.lines.map((l) => {
                  const floor = Math.round(l.listPrice * 0.88);
                  const proposed = l.quoted ?? l.listPrice;
                  const margin =
                    Math.round(((proposed - floor) / proposed) * 1000) / 10;
                  return (
                    <Tr key={l.sku}>
                      <Td>{l.name}</Td>
                      <Td className="font-mono">{l.sku}</Td>
                      <Td numeric>{toPersianDigits(l.qty)}</Td>
                      <Td numeric>{formatRial(l.listPrice)}</Td>
                      <Td numeric className="text-ink3">
                        {formatRial(floor)}
                      </Td>
                      <Td>
                        <Field label={`قیمت پیشنهادی ${l.name}`} srLabel>
                          <Input
                            defaultValue={l.quoted ?? ""}
                            placeholder={String(l.listPrice)}
                            dir="ltr"
                            className="w-28 text-center"
                          />
                        </Field>
                      </Td>
                      <Td numeric>
                        <span className={margin < 3 ? "text-warn" : "text-ok"}>
                          {toPersianDigits(margin)}٪
                        </span>
                      </Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </TableWrap>
            <div className="px-4 pb-3.5">
              <span className="text-[11.5px] text-ink3">
                «کف مجاز» از سطح نماینده و قواعد تخفیف می‌آید. قیمت زیر کف، استعلام
                را به تأیید مدیر فروش می‌فرستد.
              </span>
            </div>
          </Card>

          <Card>
            <CardTitle>گفت‌وگو با نماینده</CardTitle>
            <Thread messages={quote.messages} side="company" />
            {open && (
              <>
                <Field label="پاسخ شما" srLabel>
                  <Textarea placeholder="توضیح پیشنهاد قیمت…" />
                </Field>
                <Split>
                  <HLine />
                  <Button size="sm">ارسال پیام</Button>
                </Split>
              </>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-3.5">
          <Card>
            <CardTitle
              right={
                <Chip tone={quoteStatusTone[quote.status]}>
                  {quoteStatusLabel[quote.status]}
                </Chip>
              }
            >
              خلاصه
            </CardTitle>
            <KV label="مبلغ درخواستی" value={formatRial(quote.requestedTotal)} />
            {quote.quotedTotal !== null && (
              <KV label="مبلغ پیشنهادی" value={formatRial(quote.quotedTotal)} />
            )}
            <Field label="اعتبار پیشنهاد">
              <Input defaultValue={quote.validUntil ?? "۷ روز"} />
            </Field>
          </Card>

          <Card>
            <CardTitle>نماینده</CardTitle>
            <KV label="سطح" value={dealer?.level ?? "—"} />
            <KV label="خرید ۳ ماه" value={formatRial(dealer?.purchase3m ?? 0)} />
            <KV label="مانده" value={formatRial(dealer?.balance ?? 0)} />
            <KV label="معوق" value={formatRial(dealer?.overdue ?? 0)} />
            {dealer && (
              <Button size="sm" href={`/admin/dealers/${dealer.id}`}>
                پروندهٔ نماینده
              </Button>
            )}
          </Card>

          <Card muted>
            <CardTitle>سابقهٔ استعلام</CardTitle>
            <Placeholder height={70}>
              نرخ تبدیل استعلام به سفارش این نماینده: ۷۲٪ · میانگین تخفیف
              درخواستی: ۹٪
            </Placeholder>
          </Card>
        </div>
      </div>
    </>
  );
}
