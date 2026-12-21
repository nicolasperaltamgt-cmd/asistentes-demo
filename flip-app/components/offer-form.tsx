"use client";
import { useState } from "react";
import { ProductImage } from "@/components/product";
import { Button, ButtonLink, Chip, Field, Input, Notice } from "@/components/ui";
import type { DemoProduct } from "@/lib/demo-data";
import { ars, bps, formatArs } from "@/lib/money";
import { actions, useLocal } from "@/lib/store";

/** Política de ejemplo: la oferta debe ser al menos el 50 % del precio y menor que el precio. */
const MIN_BPS = 5000;
export function OfferForm({ product }: { product: DemoProduct }) {
  const { sentOffers } = useLocal();
  const [val, setVal] = useState("");
  const [error, setError] = useState("");
  const sent = sentOffers[product.id];
  const minOffer = bps(product.price, MIN_BPS);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const amount = ars(Number(val));
    if (!val) return setError("Ingresá un monto.");
    if (amount >= product.price) return setError("La oferta debe ser menor al precio publicado. Si querés pagarlo completo, usá Comprar.");
    if (amount < minOffer) return setError(`La oferta mínima es ${formatArs(minOffer)} (50 % del precio).`);
    setError(""); actions.sendOffer(product.id, amount);
  }

  if (sent) return (
    <div className="space-y-5">
      <Notice tone="ok" title="Oferta registrada">Guardamos tu oferta de {formatArs(sent)} en este dispositivo. En la versión real, el vendedor la recibe y puede aceptarla, rechazarla o contraofertar (Fase 6).</Notice>
      <ButtonLink href="/chats/c1" variant="secondary" block>Ver una conversación de ejemplo</ButtonLink>
      <ButtonLink href={`/producto/${product.id}`} variant="ghost" block>Volver al producto</ButtonLink>
    </div>
  );
  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="flex items-center gap-3"><ProductImage product={product} className="h-16 w-16 rounded-xl" /><div><p className="font-semibold">{product.title}</p><p className="text-ink-soft">Precio publicado {formatArs(product.price)}</p></div></div>
      <div className="flex gap-2" role="group" aria-label="Atajos de oferta">
        {[5, 10, 15].map((d) => <Chip key={d} onClick={() => setVal(String(Math.round(bps(product.price, 10_000 - d * 100) / 100)))} className="flex-1">−{d} %</Chip>)}
      </div>
      <Field id="offer" label="Tu oferta (ARS)" error={error} hint={`Mínimo ${formatArs(minOffer)}`}>
        <Input id="offer" inputMode="numeric" value={val} onChange={(e) => setVal(e.target.value.replace(/\D/g, ""))} aria-invalid={!!error} />
      </Field>
      <Button type="submit" block>Enviar oferta</Button>
    </form>
  );
}
