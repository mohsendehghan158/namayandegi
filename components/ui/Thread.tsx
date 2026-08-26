import { cn } from "@/lib/cn";

export type ThreadMessage = {
  from: "dealer" | "company";
  author: string;
  at: string;
  text: string;
};

/**
 * A negotiation thread. `side` says which party is reading, so their own
 * messages sit on the inline-end and read as "mine".
 */
export function Thread({
  messages,
  side,
}: {
  messages: ThreadMessage[];
  side: "dealer" | "company";
}) {
  if (messages.length === 0) {
    return (
      <p className="m-0 text-[12.5px] text-ink4">هنوز پیامی رد و بدل نشده است.</p>
    );
  }

  return (
    <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
      {messages.map((m, i) => {
        const mine = m.from === side;
        return (
          <li
            key={i}
            className={cn("flex flex-col gap-1", mine ? "items-end" : "items-start")}
          >
            <div
              className={cn(
                "max-w-[46ch] rounded-lg border px-3 py-2 text-[12.5px] leading-relaxed",
                mine
                  ? "border-line bg-sub text-ink"
                  : "border-line2 bg-frame text-ink2"
              )}
            >
              {m.text}
            </div>
            <span className="text-[10.5px] text-ink4">
              {m.author} · {m.at}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
