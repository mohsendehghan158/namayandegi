"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";

/** خروج: نشست سمت لاراول باطل می‌شود، بعد صفحهٔ ورود. */
export function SignOutButton({ to }: { to: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      disabled={pending}
      title="خروج"
      onClick={async () => {
        setPending(true);
        try {
          await api.auth.logout();
        } catch {
          // نشستی که همین حالا هم باطل است، خطایش تغییری نمی‌دهد.
        }
        router.replace(to);
        router.refresh();
      }}
      className="cursor-pointer rounded-md border border-line px-2 py-0.5 text-[11px] text-ink4 hover:bg-sub hover:text-ink2 disabled:opacity-50"
    >
      {pending ? "…" : "خروج"}
    </button>
  );
}
