"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Select } from "@/components/ui/Field";
import { KV, Split } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { ApiError, api, primeCsrf } from "@/lib/api/client";
import type { QuotedPrice } from "@/lib/api/types";

/**
 * شبیه‌ساز کارشناس.
 *
 * همان `PriceService` را صدا می‌زند که کاتالوگ و سبد می‌زنند، و همان ردِ
 * محاسبه‌ای را نشان می‌دهد که بک‌اند تولید کرده — بدون بازمحاسبه در
 * فرانت. مسیر محاسباتی دوم یعنی روزی کارشناس با اطمینان عدد غلط می‌گوید.
 */
export function PriceSimulator({
  dealers,
  products,
}: {
  dealers: Array<{ id: number; label: string }>;
  products: Array<{ id: number; label: string }>;
}) {
  const [dealerId, setDealerId] = useState(dealers[0]?.id ?? 0);
  const [productId, setProductId] = useState(products[0]?.id ?? 0);
  const [quantity, setQuantity] = useState("1");
  const [term, setTerm] = useState("cash");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuotedPrice | null>(null);

  const usable = dealers.length > 0 && products.length > 0;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      await primeCsrf();
      const { data } = await api.admin.pricing.simulate({
        dealer_id: dealerId,
        product_id: productId,
        quantity: Math.max(1, Number(quantity) || 1),
        payment_term: term,
      });

      setResult(data);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "شبیه‌سازی انجام نشد.");
      setResult(null);
    } finally {
      setPending(false);
    }
  }

  if (!usable) {
    return (
      <span className="text-[11.5px] text-ink3">
        شبیه‌ساز به نماینده و کالای واقعی نیاز دارد؛ با بک‌اند فعال در دسترس است.
      </span>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Field label="نماینده">
          <Select
            value={dealerId}
            onChange={(event) => setDealerId(Number(event.target.value))}
          >
            {dealers.map((dealer) => (
              <option key={dealer.id} value={dealer.id}>
                {dealer.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="کالا">
          <Select
            value={productId}
            onChange={(event) => setProductId(Number(event.target.value))}
          >
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="تعداد">
          <Input
            dir="ltr"
            inputMode="numeric"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value.replace(/\D/g, ""))}
          />
        </Field>

        <Field label="شرایط پرداخت">
          <Select value={term} onChange={(event) => setTerm(event.target.value)}>
            <option value="cash">نقدی</option>
            <option value="credit_30">اعتباری ۳۰ روزه</option>
            <option value="credit_60">اعتباری ۶۰ روزه</option>
            <option value="credit_90">اعتباری ۹۰ روزه</option>
          </Select>
        </Field>
      </div>

      {error && (
        <p role="alert" className="m-0 text-[11.5px] text-stop">
          {error}
        </p>
      )}

      <Split>
        <Button type="submit" variant="primary" size="sm" disabled={pending}>
          {pending ? "در حال محاسبه…" : "محاسبه"}
        </Button>
      </Split>

      {result && (
        <div className="flex flex-col gap-2 rounded-md border border-line2 bg-sub p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Chip>قیمت لیست {formatRial(result.list_unit_price)}</Chip>
            {result.trace.map((step, index) => (
              <Chip key={index} tone="warn">
                {String(step.label ?? step.rule ?? "قاعده")}
                {typeof step.percent === "number" && ` ${toPersianDigits(step.percent)}٪`}
              </Chip>
            ))}
            <Chip tone="ok">قیمت نهایی {formatRial(result.final_unit_price)}</Chip>
          </div>
          <KV label="تخفیف هر واحد" value={formatRial(result.unit_discount)} />
          <KV label="جمع ردیف" value={formatRial(result.line_total)} total />
        </div>
      )}
    </form>
  );
}
