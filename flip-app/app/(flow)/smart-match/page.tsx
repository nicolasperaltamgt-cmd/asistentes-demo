"use client";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { ProductCard } from "@/components/product";
import { ButtonLink, Empty, Notice } from "@/components/ui";
import { PRODUCTS } from "@/lib/demo-data";
import { matches } from "@/lib/match";
import { formatArs } from "@/lib/money";
import { useLocal } from "@/lib/store";

export default function SmartMatch() {
  const { searches } = useLocal();
  return (
    <>
      <PageHeader title="Smart Match" fallback="/" />
      <p className="mb-5 text-ink-soft">Cruzamos lo que buscás con lo que se publica. Mostramos solo coincidencias reales entre tus búsquedas y el catálogo de ejemplo.</p>
      {searches.length === 0 ? (
        <Empty title="Todavía no tenés búsquedas" action={<ButtonLink href="/estoy-buscando">Crear una búsqueda</ButtonLink>}>Con una búsqueda guardada, acá vas a ver qué publicaciones coinciden.</Empty>
      ) : (
        <div className="space-y-8">
          {searches.map((s) => {
            const hits = PRODUCTS.filter((p) => matches(s, p));
            return (
              <section key={s.id} aria-label={`Coincidencias para ${s.text}`}>
                <h2 className="font-bold">{s.text}</h2>
                <p className="mb-3 text-sm text-ink-soft">{s.category === "any" ? "Cualquier categoría" : s.category}{s.maxBudget ? ` · hasta ${formatArs(s.maxBudget)}` : ""} · {hits.length} {hits.length === 1 ? "coincidencia" : "coincidencias"}</p>
                {hits.length ? <ul className="grid grid-cols-2 gap-x-3 gap-y-5">{hits.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>
                  : <Notice tone="violet">Nada compatible por ahora. Cuando alguien publique algo, te vamos a avisar (Fase 5).</Notice>}
              </section>
            );
          })}
        </div>
      )}
      <p className="mt-8 text-center text-sm text-ink-soft">¿Vendés algo? <Link href="/vender" className="font-semibold text-coral-700 underline">Publicalo</Link> y verás cuántas búsquedas reales coinciden.</p>
    </>
  );
}
