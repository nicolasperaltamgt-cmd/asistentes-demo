import Link from "next/link";
import { Avatar, DemoTag, Empty } from "@/components/ui";
import { CHATS, product, seller } from "@/lib/demo-data";

export const metadata = { title: "Chats" };
export default function Chats() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-3xl font-extrabold tracking-tight">Chats</h1><DemoTag label="Conversaciones de ejemplo" /></div>
      {CHATS.length === 0 ? <Empty title="Todavía no tenés mensajes">Cuando hagas una oferta o te escriban, vas a verlo acá.</Empty> : (
        <ul>
          {CHATS.map((c) => {
            const p = product(c.productId)!, u = seller(c.withId)!, last = c.messages[c.messages.length - 1]!;
            return (
              <li key={c.id}>
                <Link href={`/chats/${c.id}`} className="tap flex items-center gap-3 border-b border-line py-3.5">
                  <Avatar name={u.name} size={48} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2"><span className="font-semibold">{u.name}</span><span className="text-xs text-ink-soft">{last.at}</span></span>
                    <span className="block truncate text-sm text-ink-soft">{p.title}</span>
                    <span className={`block truncate text-sm ${c.unread ? "font-semibold text-ink" : "text-ink-soft"}`}>{last.text}</span>
                  </span>
                  {c.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-violet-600 px-1.5 text-xs font-bold text-white">{c.unread}<span className="sr-only"> sin leer</span></span>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
