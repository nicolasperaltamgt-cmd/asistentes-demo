"use client";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { ProductImage } from "@/components/product";
import { Button, ButtonLink, DemoTag, Notice } from "@/components/ui";
import { product, seller, type DemoChat } from "@/lib/demo-data";
import { formatArs } from "@/lib/money";
import { actions, useLocal } from "@/lib/store";

export function ChatView({ chat }: { chat: DemoChat }) {
  const { offers } = useLocal();
  const p = product(chat.productId)!, u = seller(chat.withId)!;
  const decision = offers[chat.id];
  return (
    <div className="flex min-h-[calc(100dvh-1rem)] flex-col">
      <PageHeader title={u.name} fallback="/chats" right={<DemoTag label="Ejemplo" />} />
      <Link href={`/producto/${p.id}`} className="tap mb-4 flex items-center gap-3 rounded-[var(--radius-card)] border border-line p-3">
        <ProductImage product={p} className="h-12 w-12 shrink-0 rounded-xl" />
        <span className="min-w-0"><span className="block truncate font-semibold">{p.title}</span><span className="text-sm text-ink-soft">{formatArs(p.price)}</span></span>
      </Link>

      <ol className="flex flex-1 flex-col gap-2.5" aria-label="Mensajes">
        {chat.messages.map((m, i) => (
          <li key={i} className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${m.from === "me" ? "self-end rounded-br-md bg-violet-100" : "self-start rounded-bl-md bg-white ring-1 ring-line"}`}>
            {m.text}<span className="mt-0.5 block text-[11px] text-ink-soft">{m.at}</span>
          </li>
        ))}
        {chat.counterOffer && (
          <li className="max-w-[88%] self-start rounded-2xl border border-line bg-white p-4" aria-live="polite">
            <p className="text-sm text-ink-soft">Contraoferta de {u.name}</p>
            <p className="text-3xl font-extrabold tracking-tight">{formatArs(chat.counterOffer)}</p>
            <p className="text-sm text-ink-soft">Precio publicado {formatArs(p.price)}</p>
            {!decision && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => actions.decideOffer(chat.id, "rejected")}>Rechazar</Button>
                <Button onClick={() => actions.decideOffer(chat.id, "accepted")}>Aceptar</Button>
              </div>
            )}
            {decision === "accepted" && (
              <div className="mt-3 space-y-2">
                <p className="font-semibold text-ok">Aceptaste la oferta.</p>
                <ButtonLink href={`/checkout/${p.id}?precio=${chat.counterOffer}`} block>Pagar {formatArs(chat.counterOffer)}</ButtonLink>
              </div>
            )}
            {decision === "rejected" && <p className="mt-3 font-semibold text-danger">Rechazaste la oferta.</p>}
          </li>
        )}
      </ol>

      <div className="mt-6 space-y-3">
        <Notice tone="violet" title="Pago protegido en FLIP">Si aceptás la oferta, el pago queda resguardado hasta que recibís el producto y confirmás que está todo bien.</Notice>
        <div className="flex gap-2">
          <label htmlFor="msg" className="sr-only">Mensaje</label>
          <input id="msg" disabled placeholder="Mensajes en tiempo real: Fase 6" className="tap min-w-0 flex-1 rounded-full border border-line bg-sunken px-4 text-ink-soft placeholder:text-ink-soft" />
        </div>
      </div>
    </div>
  );
}
