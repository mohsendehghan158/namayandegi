import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field, Textarea } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Thread } from "@/components/ui/Thread";
import { KV, Split, HLine } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { findQuote, quotes, quoteStatusLabel, quoteStatusTone } from "@/lib/mock-features";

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

export default async function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const quote = findQuote(id);
  if (!quote) notFound();

  const saving =
    quote.quotedTotal !== null ? quote.requestedTotal - quote.quotedTotal : null;
  const savingPercent =
    saving !== null ? Math.round((saving / quote.requestedTotal) * 1000) / 10 : null;
  const actionable = quote.status === "quoted" || quote.status === "negotiating";

  return (
    <>
      <PageHeader
        title={
          <>
            استعلام <span className="num">{quote.id}</span>
          </>
        }
        subtitle={`ثبت ${quote.createdAt} · ${quote.lines.length} ردیف`}
        actions={<Button href="/portal/quotes">بازگشت</Button>}
      />

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-3.5">
          <Card padded={false}>
            <TableWrap caption={`اقلام استعلام ${quote.id}`}>
              <Thead>
                <Tr>
                  <Th>کالا</Th>
                  <Th>کد</Th>
                  <Th>تعداد</Th>
                  <Th>قیمت لیست</Th>
                  <Th>قیمت پیشنهادی</Th>
                  <Th>جمع</Th>
                </Tr>
              </Thead>
              <Tbody>
                {quote.lines.map((l) => (
                  <Tr key={l.sku}>
                    <Td>{l.name}</Td>
                    <Td className="font-mono">{l.sku}</Td>
                    <Td numeric>{toPersianDigits(l.qty)}</Td>
                    <Td numeric>{formatRial(l.listPrice)}</Td>
                    <Td numeric>
                      {l.quoted ? (
                        <span className="text-ok">{formatRial(l.quoted)}</span>
                      ) : (
                        "—"
                      )}
                    </Td>
                    <Td numeric>
                      {formatRial((l.quoted ?? l.listPrice) * l.qty)}
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </TableWrap>
          </Card>

          <Card>
            <CardTitle>گفت‌وگو با کارشناس</CardTitle>
            <Thread messages={quote.messages} side="dealer" />
            {actionable && (
              <>
                <Field label="پاسخ شما" srLabel>
                  <Textarea placeholder="پیام خود را بنویسید…" />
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
              <>
                <KV label="مبلغ پیشنهادی" value={formatRial(quote.quotedTotal)} />
                <KV
                  label="صرفه‌جویی"
                  value={`${formatRial(saving!)} (${toPersianDigits(savingPercent!)}٪)`}
                />
              </>
            )}
            {quote.validUntil && <KV label="اعتبار تا" value={quote.validUntil} />}
          </Card>

          {actionable && (
            <Card muted>
              <CardTitle>تصمیم شما</CardTitle>
              <span className="text-[11.5px] text-ink3">
                پذیرش، استعلام را با همین قیمت‌ها به سبد خرید تبدیل می‌کند.
              </span>
              <Button variant="primary" href="/portal/cart">
                پذیرش و افزودن به سبد
              </Button>
              <Button>درخواست تخفیف بیشتر</Button>
              <Button variant="dashed" size="sm">
                انصراف از استعلام
              </Button>
            </Card>
          )}

          {quote.status === "accepted" && (
            <Card muted>
              <CardTitle>نتیجه</CardTitle>
              <span className="text-[12.5px] text-ink2">
                این استعلام پذیرفته و به سفارش تبدیل شده است.
              </span>
              <Button size="sm" href="/portal/orders">
                مشاهدهٔ سفارش‌ها
              </Button>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
