"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Sparkles, TriangleAlert, Zap } from "lucide-react";
import { Badge, Button, Field, Input, Notice, Select, Stars, Textarea } from "@/components/ui";
import { CATEGORIES, CONDITIONS, type Category, type Condition } from "@/lib/demo-data";
import { useDraft } from "@/lib/draft";
import { matches } from "@/lib/match";
import { ars, breakdown, formatArs } from "@/lib/money";
import { useLocal } from "@/lib/store";

interface Values { title: string; brand: string; description: string; category: Category | ""; condition: Condition | ""; size: string; price: string }
const EMPTY: Values = { title: "", brand: "", description: "", category: "", condition: "", size: "", price: "" };
/** Ejemplo ESTÁTICO para mostrar el diseño de las sugerencias. No proviene de analizar la foto. */
const EXAMPLE: Values = { title: "Zapatillas Nike Air Force 1 – Talle 42", brand: "Nike", description: "Zapatillas Nike Air Force 1 en buen estado, poco uso. Talle 42. Se entregan con caja.", category: "Ropa", condition: "Excelente", size: "42", price: "110000" };

export function ListingForm({ mode, initial }: { mode: "new" | "edit"; initial?: Partial<Values> }) {
  const router = useRouter();
  const { photos } = useDraft();
  const { searches } = useLocal();
  const [v, setV] = useState<Values>({ ...EMPTY, ...initial });
  const [example, setExample] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [tried, setTried] = useState(false);
  const set = <K extends keyof Values>(k: K, val: Values[K]) => setV((s) => ({ ...s, [k]: val }));
  const priceMinor = v.price ? ars(Number(v.price)) : 0;

  const errors = {
    title: v.title.trim().length < 5 ? "El título debe tener al menos 5 caracteres." : "",
    category: v.category ? "" : "Elegí una categoría.",
    condition: v.condition ? "" : "Elegí el estado.",
    price: priceMinor < ars(500) ? "Ingresá un precio de al menos $500." : "",
  };
  const valid = Object.values(errors).every((e) => !e);

  const missing = useMemo(() => {
    const m: string[] = [];
    if (photos.length < 3 && mode === "new") m.push("Sumá al menos 3 fotos (frente, detalle y etiqueta).");
    if (!v.brand.trim()) m.push("Indicá la marca, si la conocés.");
    if (v.category === "Ropa" && !v.size.trim()) m.push("Agregá el talle.");
    if (v.description.trim().length < 40) m.push("La descripción es corta: sumá medidas, usos y detalles.");
    return m;
  }, [photos.length, v, mode]);

  const interested = useMemo(
    () => v.category && priceMinor ? searches.filter((s) => matches(s, { title: v.title, brand: v.brand, category: v.category as Category, price: priceMinor })).length : 0,
    [searches, v, priceMinor],
  );
  const fees = priceMinor ? breakdown(priceMinor, 0) : null;

  function submit(e: React.FormEvent) {
    e.preventDefault(); setTried(true);
    if (!valid || !confirm) return;
    router.push(mode === "new" ? "/vender/confirmado" : "/perfil/publicaciones");
  }
  const err = (k: keyof typeof errors) => (tried ? errors[k] : "");

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {mode === "new" && (
        <>
          {photos.length > 0 && (
            <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar" aria-label="Fotos del producto">
              {photos.map((p, i) => <li key={p.url} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl"><Image src={p.url} alt={`Foto ${i + 1}`} fill unoptimized className="object-cover" /></li>)}
            </ul>
          )}
          <div className="rounded-[var(--radius-card)] bg-violet-50 p-4">
            <p className="flex items-center gap-2 font-bold"><Sparkles className="h-5 w-5 text-violet-600" aria-hidden="true" />FLIP AI <Badge tone="neutral">Fase 4</Badge></p>
            <p className="mt-1 text-sm text-ink-soft">Todavía no analiza tus fotos. Cuando esté conectada, te va a sugerir título, descripción y categoría; vos siempre confirmás antes de publicar.</p>
            <Button variant="secondary" className="mt-3 !bg-white" onClick={() => { setV(EXAMPLE); setExample(true); }}>Ver un ejemplo de sugerencias</Button>
            {example && <p className="mt-2 text-sm font-semibold text-warn">Ejemplo fijo de demostración: no proviene de tu foto.</p>}
          </div>
        </>
      )}

      <Field id="title" label="Título" error={err("title")}><Input id="title" value={v.title} maxLength={80} onChange={(e) => set("title", e.target.value)} aria-invalid={!!err("title")} /></Field>
      <Field id="description" label="Descripción"><Textarea id="description" value={v.description} maxLength={1000} onChange={(e) => set("description", e.target.value)} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field id="category" label="Categoría" error={err("category")}>
          <Select id="category" value={v.category} onChange={(e) => set("category", e.target.value as Category)} aria-invalid={!!err("category")}><option value="">Elegir</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>
        </Field>
        <Field id="condition" label="Estado" error={err("condition")}>
          <Select id="condition" value={v.condition} onChange={(e) => set("condition", e.target.value as Condition)} aria-invalid={!!err("condition")}><option value="">Elegir</option>{CONDITIONS.map((c) => <option key={c}>{c}</option>)}</Select>
        </Field>
        <Field id="brand" label="Marca"><Input id="brand" value={v.brand} onChange={(e) => set("brand", e.target.value)} /></Field>
        <Field id="size" label="Talle"><Input id="size" value={v.size} onChange={(e) => set("size", e.target.value)} /></Field>
      </div>

      <Field id="price" label="Tu precio (ARS)" error={err("price")} hint={priceMinor ? `Lo ves como ${formatArs(priceMinor)}` : undefined}>
        <Input id="price" inputMode="numeric" value={v.price} onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))} aria-invalid={!!err("price")} />
      </Field>
      <Notice tone="violet" title="Sin estimación de precio por ahora">
        {example ? "Rango de ejemplo (demo): $95.000 – $125.000. No está basado en ventas reales." : "Solo mostraremos un rango cuando existan datos de ventas suficientes. No inventamos precios de mercado."}
      </Notice>
      {fees && <p className="text-sm text-ink-soft">Si se vende a {formatArs(priceMinor)}, vos recibís <b className="text-ink">{formatArs(fees.sellerPayout)}</b> (sin comisión de venta). El comprador paga la tarifa de protección.</p>}

      {missing.length > 0 && (
        <Notice tone="warn" title="Para vender mejor, falta:">
          <ul className="mt-1 list-disc space-y-0.5 pl-5">{missing.map((m) => <li key={m}>{m}</li>)}</ul>
        </Notice>
      )}

      <div className="rounded-[var(--radius-card)] border border-line p-4">
        <p className="flex items-center gap-2 font-bold"><Zap className="h-5 w-5 text-violet-600" aria-hidden="true" />Demanda (Smart Match)</p>
        <p className="mt-1 text-sm text-ink-soft" aria-live="polite">
          {interested > 0 ? <>{interested} {interested === 1 ? "búsqueda guardada coincide" : "búsquedas guardadas coinciden"} con este producto.</> : "Ninguna búsqueda guardada coincide todavía. Solo contamos búsquedas reales de personas; no estimamos demanda."}
        </p>
        <Link href="/estoy-buscando" className="mt-1 inline-block text-sm font-semibold text-coral-700 underline">Ver mis búsquedas</Link>
      </div>

      <label className="flex items-start gap-3 text-[15px]">
        <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-1 h-5 w-5 accent-[var(--color-coral-600)]" aria-describedby={tried && !confirm ? "confirm-err" : undefined} />
        <span>Revisé la información y confirmo que es verdadera. Entiendo que FLIP no garantiza autenticidad ni estado del producto.</span>
      </label>
      {tried && !confirm && <p id="confirm-err" role="alert" className="flex items-center gap-1.5 text-sm font-medium text-danger"><TriangleAlert className="h-4 w-4" aria-hidden="true" />Confirmá la información para continuar.</p>}

      <Button type="submit" block>{mode === "new" ? "Publicar (demo)" : "Guardar cambios (demo)"}</Button>
      <p className="text-center text-xs text-ink-soft">En la Fase 1 nada se guarda en un servidor.</p>
    </form>
  );
}
