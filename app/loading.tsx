export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-paper p-6"
    >
      <span className="text-[13px] text-ink3">در حال بارگذاری…</span>
    </div>
  );
}
