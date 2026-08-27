import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { dataSource, mayFallBackToMock } from "@/lib/api/config";
import { ApiError, BackendUnreachable, api } from "@/lib/api/server";
import type { AuthenticatedUser } from "@/lib/api/types";
import { dealer as mockDealer } from "@/lib/mock";

/** کاربر ساختگیِ حالت بدون بک‌اند، تا پیش‌نمایش ایستا هم چیزی برای نشان‌دادن داشته باشد. */
const demoDealerUser: AuthenticatedUser = {
  id: 0,
  name: mockDealer.name,
  email: "demo@example.test",
  role: "dealer_owner",
  role_label: "مدیر نمایندگی",
  is_staff: false,
  dealer: { id: 0, code: mockDealer.code, name: mockDealer.name, tier: "silver" },
};

const demoStaffUser: AuthenticatedUser = {
  id: 0,
  name: "کارشناس نمونه",
  email: "demo-staff@example.test",
  role: "admin",
  role_label: "مدیر سیستم",
  is_staff: true,
};

/**
 * کاربر نشست جاری، یا null اگر وارد نشده باشد.
 *
 * `cache` برای این است که یک render، هر چند صفحه و layout هم داشته باشد،
 * فقط یک بار `GET /api/v1/me` بزند.
 */
export const currentUser = cache(async (): Promise<AuthenticatedUser | null> => {
  if (dataSource() === "mock") return demoDealerUser;

  try {
    const response = await api.auth.me();
    return response.data;
  } catch (error) {
    if (error instanceof ApiError && (error.unauthenticated || error.forbidden)) {
      return null;
    }

    if (error instanceof BackendUnreachable && mayFallBackToMock()) {
      // توسعه‌دهنده‌ای که فقط فرانت را بالا آورده نباید به دیوار بخورد؛
      // هشدارش در ترمینال هست و در production این مسیر بسته است.
      console.warn(`[auth] ${error.message} — کاربر نمونه جای نشست واقعی نشست.`);
      return demoDealerUser;
    }

    throw error;
  }
});

/** صفحات پرتال: باید وارد شده باشد و به یک نمایندگی وصل باشد. */
export async function requireDealer(): Promise<AuthenticatedUser> {
  const user = await currentUser();

  if (user === null) redirect("/portal/login");

  // کارکنان شرکت نمایندگی ندارند؛ `dealer.context` بک‌اند هم همین را می‌گوید.
  if (user.dealer === undefined) redirect("/admin");

  return user;
}

/** صفحات پنل شرکت: باید کارمند باشد. */
export async function requireStaff(): Promise<AuthenticatedUser> {
  if (dataSource() === "mock") return demoStaffUser;

  const user = await currentUser();

  if (user === null) redirect("/admin/login");
  if (!user.is_staff) redirect("/portal");

  return user;
}
