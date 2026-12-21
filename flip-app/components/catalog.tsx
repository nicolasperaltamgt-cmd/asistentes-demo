"use client";
import { useMemo, useState } from "react";
import { SlidersHorizontal, Search as SearchIcon } from "lucide-react";
import { CATEGORIES, CONDITIONS, PRODUCTS, type Category, type Condition } from "@/lib/demo-data";
import { ars, formatArs } from "@/lib/money";
import { Chip, DemoTag, Empty, Field, Input, Select, inputCls } from "@/components/ui";
import { ProductCard } from "@/components/product";

type Sort = "rel" | "asc" | "desc" | "off";
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function Catalog({ initialQ = "", initialCategory = "Todo", searchBox = false }: { initialQ?: string; initialCategory?: string; searchBox?: boolean }) {
  const [q, setQ] = useState(initialQ);
  const [cat, setCat] = useState<Category | "Todo">((CATEGORIES as readonly string[]).includes(initialCategory) ? (initialCategory as Category) : "Todo");
  const [cond, setCond] = useState<Condition | "">("");
  const [max, setMax] = useState("");
  const [sort, setSort] = useState<Sort>("rel");
  const [open, setOpen] = useState(false);

  const list = useMemo(() => {
    const maxMinor = max ? ars(Number(max.replace(/\D/g, ""))) : 0;
    const words = norm(q).split(/\s+/).filter(Boolean);
    const out = PRODUCTS.filter((p) =>
      (cat === "Todo" || p.category === cat) &&
      (!cond || p.condition === cond) &&
      (!maxMinor || p.price <= maxMinor) &&
      words.every((w) => norm(`${p.title} ${p.brand} ${p.category}`).includes(w)));
    const off = (p: (typeof PRODUCTS)[number]) => (p.oldPrice ? 1 - p.price / p.oldPrice : 0);
    if (sort === "asc") out.sort((a, b) => a.price - b.price);
    if (sort === "desc") out.sort((a, b) => b.price - a.price);
    if (sort === "off") out.sort((a, b) => off(b) - off(a));
    return out;
  }, [q, cat, cond, max, sort]);

  const activeFilters = (cond ? 1 : 0) + (max ? 1 : 0);

  return (
    <div className="space-y-4">
      {searchBox && (
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
          <label htmlFor="q" className="sr-only">Buscar productos</label>
          <input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="¿Qué estás buscando?" autoFocus
            className={`${inputCls} !rounded-full pl-12`} />
        </div>
      )}
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar" role="group" aria-label="Categorías">
        {(["Todo", ...CATEGORIES] as const).map((c) => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-soft" aria-live="polite">{list.length} {list.length === 1 ? "resultado" : "resultados"} <DemoTag label="demo" /></p>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
          className="press tap inline-flex items-center gap-2 rounded-full bg-sunken px-4 text-sm font-semibold">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filtros{activeFilters ? ` (${activeFilters})` : ""}
        </button>
      </div>
      {open && (
        <div className="rise space-y-4 rounded-[var(--radius-card)] border border-line p-4">
          <Field id="sort" label="Ordenar por">
            <Select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="rel">Relevancia</option><option value="asc">Menor precio</option><option value="desc">Mayor precio</option><option value="off">Mayor descuento</option>
            </Select>
          </Field>
          <Field id="cond" label="Estado">
            <Select id="cond" value={cond} onChange={(e) => setCond(e.target.value as Condition | "")}>
              <option value="">Cualquiera</option>{CONDITIONS.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field id="max" label="Precio máximo" hint={max ? `Hasta ${formatArs(ars(Number(max.replace(/\D/g, ""))))}` : "En pesos argentinos"}>
            <Input id="max" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder="Ej.: 100000" />
          </Field>
          <button type="button" className="text-sm font-semibold text-coral-700 underline" onClick={() => { setCond(""); setMax(""); setSort("rel"); }}>Limpiar filtros</button>
        </div>
      )}
      {list.length ? (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5">{list.map((p) => <li key={p.id} className="rise"><ProductCard product={p} /></li>)}</ul>
      ) : (
        <Empty title="No encontramos resultados">Probá con otra palabra o sacá algún filtro. También podés avisarnos qué buscás y te notificamos.</Empty>
      )}
    </div>
  );
}
