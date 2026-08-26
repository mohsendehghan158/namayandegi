import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { Tabs } from "@/components/ui/Tabs";
import { Field, Input } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { ProgressBar, Split, HLine, Placeholder } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { rebatePrograms, rebateTiers } from "@/lib/mock-features";
import { adminDealers } from "@/lib/mock";

export const metadata: Metadata = { title: "پاداش و تشویق" };

function ProgramsTab() {
  return (
    <div className="flex flex-col gap-3.5">
      <TableWrap caption="برنامه‌های پاداش تعریف‌شده">
        <Thead>
          <Tr>
            <Th>نام برنامه</Th>
            <Th>نوع</Th>
            <Th>مبنا</Th>
            <Th>پله</Th>
            <Th>نماینده</Th>
            <Th>وضعیت</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {rebatePrograms.map((p) => (
            <Tr key={p.name}>
              <Td>{p.name}</Td>
              <Td>{p.type}</Td>
              <Td>{p.basis}</Td>
              <Td numeric>{toPersianDigits(p.tiers)}</Td>
              <Td numeric>{toPersianDigits(p.dealers)}</Td>
              <Td>
                <Chip tone={p.tone}>{p.status}</Chip>
              </Td>
              <Td>
                <Button size="sm">ویرایش</Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>

      <Card>
        <CardTitle right="پاداش حجمی فصلی">پله‌ها</CardTitle>
        <TableWrap caption="پله‌های برنامهٔ پاداش حجمی">
          <Thead>
            <Tr>
              <Th>پله</Th>
              <Th>از (ریال)</Th>
              <Th>تا (ریال)</Th>
              <Th>نرخ پاداش</Th>
              <Th></Th>
            </Tr>
          </Thead>
          <Tbody>
            {rebateTiers.map((t) => (
              <Tr key={t.label}>
                <Td>{t.label}</Td>
                <Td>
                  <Field label={`کف ${t.label}`} srLabel>
                    <Input defaultValue={t.from} dir="ltr" className="w-32 text-center" />
                  </Field>
                </Td>
                <Td>
                  <Field label={`سقف ${t.label}`} srLabel>
                    <Input
                      defaultValue={t.to ?? ""}
                      placeholder="بی‌نهایت"
                      dir="ltr"
                      className="w-32 text-center"
                    />
                  </Field>
                </Td>
                <Td>
                  <Field label={`نرخ ${t.label}`} srLabel>
                    <Input defaultValue={t.rate} dir="ltr" className="w-16 text-center" />
                  </Field>
                </Td>
                <Td>
                  <Button size="sm">حذف</Button>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </TableWrap>
        <Split>
          <Button size="sm">افزودن پله</Button>
          <HLine />
          <span className="text-[11.5px] text-ink3">
            نرخ به کل خرید دوره اعمال می‌شود، نه فقط مبلغ مازاد بر پله
          </span>
          <Button size="sm" variant="primary">
            ذخیره
          </Button>
        </Split>
      </Card>
    </div>
  );
}

function StandingTab() {
  const volumes = [512_000_000, 940_000_000, 310_000_000, 88_000_000, 0];

  return (
    <div className="flex flex-col gap-3.5">
      <TableWrap caption="وضعیت نمایندگان در دورهٔ جاری">
        <Thead>
          <Tr>
            <Th>نماینده</Th>
            <Th>سطح</Th>
            <Th>خرید دوره</Th>
            <Th>پلهٔ فعلی</Th>
            <Th>نرخ</Th>
            <Th>پاداش تعلق‌گرفته</Th>
            <Th>تا پلهٔ بعد</Th>
            <Th>پیشرفت</Th>
          </Tr>
        </Thead>
        <Tbody>
          {adminDealers.map((d, i) => {
            const volume = volumes[i] ?? 0;
            const tier =
              [...rebateTiers].reverse().find((t) => volume >= t.from) ??
              rebateTiers[0];
            const next = rebateTiers.find((t) => t.from > volume);
            const toNext = next ? next.from - volume : 0;
            const percent = next
              ? Math.round(((volume - tier.from) / (next.from - tier.from)) * 100)
              : 100;
            return (
              <Tr key={d.id}>
                <Td>{d.name}</Td>
                <Td>{d.level}</Td>
                <Td numeric>{formatRial(volume)}</Td>
                <Td>{tier.rate > 0 ? tier.label : "—"}</Td>
                <Td numeric>{toPersianDigits(tier.rate)}٪</Td>
                <Td numeric>{formatRial(volume * (tier.rate / 100))}</Td>
                <Td numeric>{next ? formatRial(toNext) : "—"}</Td>
                <Td className="w-32">
                  <ProgressBar percent={percent} label={`پیشرفت ${d.name}`} />
                </Td>
              </Tr>
            );
          })}
        </Tbody>
      </TableWrap>

      <Card muted>
        <CardTitle>تسویهٔ پایان دوره</CardTitle>
        <Placeholder height={70}>
          خروجی تسویه برای حسابداری: یادداشت بستانکار به ازای هر نماینده، یا
          اعتبار خرید دورهٔ بعد
        </Placeholder>
        <Split>
          <Button size="sm">پیش‌نمایش تسویه</Button>
          <HLine />
          <Button size="sm" variant="primary">
            بستن دوره و صدور اعتبار
          </Button>
        </Split>
      </Card>
    </div>
  );
}

export default function RebatesPage() {
  return (
    <>
      <PageHeader
        title="پاداش و تشویق"
        subtitle="دورهٔ پاییز ۱۴۰۴ · ۳۲ روز تا پایان"
        actions={
          <>
            <Button>شبیه‌ساز پاداش</Button>
            <Button variant="primary">برنامهٔ جدید</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat label="تعهد پاداش دوره" value="۴۱٫۲" detail="میلیون ریال" />
        <Stat label="نماینده در پله" value="۳۸" detail="از ۸۴" />
        <Stat label="نزدیک پلهٔ بعد" value="۱۱" detail="کمتر از ۱۰٪ فاصله" />
        <Stat label="اثر بر حاشیه" value="۲٫۱٪" detail="از فروش دوره" />
      </div>

      <Tabs
        label="بخش‌های پاداش"
        tabs={[
          { label: "برنامه‌ها و پله‌ها", content: <ProgramsTab /> },
          { label: "وضعیت نمایندگان", content: <StandingTab /> },
        ]}
      />
    </>
  );
}
