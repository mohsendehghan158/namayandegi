import type { Transport } from "./http";
import type * as T from "./types";

/**
 * تمام سطح API در یک جا، دقیقاً به همان شکلی که مسیرهای هر ماژول در
 * `backend/app/Modules/<name>/Http/Routes/` تعریفش کرده‌اند.
 *
 * لایهٔ انتقال تزریق می‌شود، پس همین یک تعریف هم برای سرور (کوکی
 * دست‌چین) و هم برای مرورگر (proxy هم‌ریشه) کار می‌کند.
 */
export function endpoints(call: Transport) {
  return {
    auth: {
      login: (input: { email: string; password: string; remember?: boolean }) =>
        call<T.Wrapped<T.AuthenticatedUser>>({
          method: "POST",
          path: "login",
          body: input,
        }),

      logout: () => call<null>({ method: "POST", path: "logout" }),

      me: () => call<T.Wrapped<T.AuthenticatedUser>>({ path: "me" }),
    },

    portal: {
      catalog: {
        list: (query?: {
          q?: string;
          group?: string;
          payment_term?: string;
          page?: number;
          per_page?: number;
        }) => call<T.Paginated<T.CatalogItem>>({ path: "portal/catalog", query }),

        show: (
          productId: number | string,
          query?: { quantity?: number; payment_term?: string },
        ) =>
          call<T.Wrapped<T.CatalogItemDetail>>({
            path: `portal/catalog/${productId}`,
            query,
          }),
      },

      orders: {
        list: (query?: { status?: string; page?: number; per_page?: number }) =>
          call<T.Paginated<T.Order>>({ path: "portal/orders", query }),

        show: (id: number | string) =>
          call<T.Wrapped<T.Order>>({ path: `portal/orders/${id}` }),

        place: (input: T.PlaceOrderInput) =>
          call<T.Wrapped<T.PlacedOrder>>({
            method: "POST",
            path: "portal/orders",
            body: input,
            idempotent: true,
          }),

        // دلیل حداقل ۱۰ نویسه می‌خواهد؛ بک‌اند nullable نمی‌پذیرد.
        cancel: (id: number | string, reason: string) =>
          call<null>({
            method: "POST",
            path: `portal/orders/${id}/cancel`,
            body: { reason },
          }),
      },

      credit: {
        show: () => call<T.Wrapped<T.CreditSnapshot>>({ path: "portal/credit" }),

        statement: (query?: { page?: number; per_page?: number }) =>
          call<T.Paginated<T.LedgerEntry>>({ path: "portal/credit/statement", query }),
      },

      invoices: {
        list: (query?: { page?: number; per_page?: number }) =>
          call<T.Paginated<T.Invoice>>({ path: "portal/invoices", query }),

        show: (id: number | string) =>
          call<T.Wrapped<T.Invoice>>({ path: `portal/invoices/${id}` }),
      },

      cheques: {
        list: (query?: { page?: number; per_page?: number }) =>
          call<T.Paginated<T.Cheque>>({ path: "portal/cheques", query }),

        show: (sayadId: string) =>
          call<T.Wrapped<T.Cheque>>({ path: `portal/cheques/${sayadId}` }),

        // استعلام صیاد؛ ۵۰۳ با کد sayad_unavailable یعنی سرویس بالا نیست.
        register: (sayadId: string) =>
          call<T.Wrapped<{ sayad_id: string; blocked: boolean }>>({
            method: "POST",
            path: "portal/cheques",
            body: { sayad_id: sayadId },
            idempotent: true,
          }),
      },

      notifications: {
        list: (query?: { unread?: boolean; page?: number; per_page?: number }) =>
          call<T.Paginated<T.NotificationItem>>({ path: "portal/notifications", query }),

        markRead: (id: number | string) =>
          call<null>({ method: "POST", path: `portal/notifications/${id}/read` }),
      },

      notices: () => call<T.Paginated<T.Notice>>({ path: "portal/notices" }),

      quotes: {
        list: (query?: { status?: string; page?: number; per_page?: number }) =>
          call<T.Paginated<T.QuoteSummary>>({ path: "portal/quotes", query }),

        show: (id: number | string) =>
          call<T.Wrapped<T.QuoteDetail>>({ path: `portal/quotes/${id}` }),

        open: (input: {
          lines: Array<{ product_id: number; quantity: number }>;
          payment_term?: string;
          note?: string;
        }) =>
          call<T.Wrapped<{ quote_id: number }>>({
            method: "POST",
            path: "portal/quotes",
            body: input,
            idempotent: true,
          }),

        respond: (
          id: number | string,
          input: { decision: "accept" | "counter" | "reject"; message?: string },
        ) => call<null>({ method: "POST", path: `portal/quotes/${id}/respond`, body: input }),

        convert: (id: number | string) =>
          call<T.Wrapped<{ order_id: number }>>({
            method: "POST",
            path: `portal/quotes/${id}/convert`,
            idempotent: true,
          }),
      },

      rewards: () => call<T.Wrapped<T.RebateStanding>>({ path: "portal/rewards" }),

      warranty: {
        list: (query?: { page?: number; per_page?: number }) =>
          call<T.Paginated<T.WarrantyRegistration>>({ path: "portal/warranty", query }),

        register: (input: {
          serial: string;
          customer_name: string;
          customer_phone: string;
        }) =>
          call<T.Wrapped<{ id: number; expires_at: string | null }>>({
            method: "POST",
            path: "portal/warranty",
            body: input,
            idempotent: true,
          }),

        requestRepair: (input: { serial: string; fault_description: string }) =>
          call<T.Wrapped<{ reference: string; under_warranty: boolean }>>({
            method: "POST",
            path: "portal/warranty/repairs",
            body: input,
            idempotent: true,
          }),
      },
    },

    admin: {
      dealers: {
        list: (query?: {
          q?: string;
          status?: string;
          tier?: string;
          page?: number;
          per_page?: number;
        }) => call<T.Paginated<T.Dealer>>({ path: "admin/dealers", query }),

        show: (id: number | string) =>
          call<T.Wrapped<T.Dealer>>({ path: `admin/dealers/${id}` }),
      },

      credit: {
        show: (dealerId: number | string) =>
          call<T.Wrapped<T.CreditSnapshot>>({ path: `admin/dealers/${dealerId}/credit` }),

        releaseBlock: (dealerId: number | string, reason: string) =>
          call<null>({
            method: "POST",
            path: `admin/dealers/${dealerId}/credit/release-block`,
            body: { reason },
          }),

        setLimit: (dealerId: number | string, limitRials: number, reason: string) =>
          call<null>({
            method: "PUT",
            path: `admin/dealers/${dealerId}/credit/limit`,
            body: { limit_rials: limitRials, reason },
          }),
      },

      products: {
        list: (query?: { q?: string; page?: number; per_page?: number }) =>
          call<T.Paginated<T.AdminProduct>>({ path: "admin/products", query }),

        show: (id: number | string) =>
          call<T.Wrapped<T.AdminProduct>>({ path: `admin/products/${id}` }),

        create: (input: T.ProductInput) =>
          call<T.Wrapped<T.AdminProduct>>({
            method: "POST",
            path: "admin/products",
            body: input,
          }),

        update: (id: number | string, input: T.ProductInput) =>
          call<T.Wrapped<T.AdminProduct>>({
            method: "PUT",
            path: `admin/products/${id}`,
            body: input,
          }),
      },

      orders: {
        list: (query?: {
          status?: string;
          dealer_id?: number;
          page?: number;
          per_page?: number;
        }) => call<T.Paginated<T.Order>>({ path: "admin/orders", query }),

        show: (id: number | string) =>
          call<
            T.Wrapped<T.Order> & {
              meta?: { allowed_transitions: Array<{ value: string; label: string }> };
            }
          >({ path: `admin/orders/${id}` }),

        transition: (id: number | string, to: string, reason?: string) =>
          call<null>({
            method: "POST",
            path: `admin/orders/${id}/transition`,
            body: { to, reason: reason ?? null },
          }),

        deliver: (id: number | string) =>
          call<null>({ method: "POST", path: `admin/orders/${id}/deliver` }),
      },

      quotes: {
        list: (query?: { status?: string; page?: number; per_page?: number }) =>
          call<T.Paginated<T.QuoteSummary>>({ path: "admin/quotes", query }),

        show: (id: number | string) =>
          call<T.Wrapped<{ lines: T.AdminQuoteLine[] } & T.QuoteSummary>>({
            path: `admin/quotes/${id}`,
          }),

        // ۴۲۲ با کد below_floor یعنی زیر کف مجاز پیشنهاد داده شده.
        price: (
          id: number | string,
          offers: Record<string, number>,
          message?: string,
        ) =>
          call<null>({
            method: "POST",
            path: `admin/quotes/${id}/price`,
            body: { offers, message: message ?? null },
          }),
      },

      taxInvoices: {
        list: (query?: { status?: string; page?: number; per_page?: number }) =>
          call<T.Paginated<T.TaxSubmission>>({ path: "admin/tax-invoices", query }),

        retry: (invoiceId: number | string) =>
          call<null>({ method: "POST", path: `admin/tax-invoices/${invoiceId}/retry` }),
      },

      payments: {
        preview: (dealerId: number, amountRials: number) =>
          call<T.Wrapped<T.AllocationPlan>>({
            method: "POST",
            path: "admin/payments/preview",
            body: { dealer_id: dealerId, amount_rials: amountRials },
          }),

        record: (input: {
          dealer_id: number;
          amount_rials: number;
          method: "transfer" | "cheque" | "cash" | "pos";
          reference?: string;
        }) =>
          call<T.Wrapped<T.AllocationPlan>>({
            method: "POST",
            path: "admin/payments",
            body: input,
            idempotent: true,
          }),
      },

      pricing: {
        simulate: (input: {
          dealer_id: number;
          product_id: number;
          quantity: number;
          payment_term: string;
          campaign_codes?: string[];
        }) =>
          call<T.Wrapped<T.QuotedPrice>>({
            method: "POST",
            path: "admin/pricing/simulate",
            body: input,
          }),
      },

      sync: {
        runs: (query?: { limit?: number }) =>
          call<T.Paginated<T.SyncRun>>({ path: "admin/sync/runs", query }),

        errors: (runId: number | string) =>
          call<T.Paginated<T.SyncError>>({ path: `admin/sync/runs/${runId}/errors` }),
      },

      audit: (query?: {
        action?: string;
        subject_type?: string;
        subject_id?: string;
        page?: number;
        per_page?: number;
      }) => call<T.Paginated<T.AuditEntry>>({ path: "admin/audit", query }),
    },
  };
}

export type Api = ReturnType<typeof endpoints>;
