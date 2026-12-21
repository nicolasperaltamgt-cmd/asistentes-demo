"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { PageHeader } from "@/components/chrome";
import { Button, ButtonLink, Empty, Field, Input, Notice, Select } from "@/components/ui";
import { CATEGORIES, type Category } from "@/lib/demo-data";
import { ars, formatArs } from "@/lib/money";
import { actions, useLocal } from "@/lib/store";

export default function EstoyBuscando() {
  const { searches } = useLocal();
  const [text, setText] = useState(""), [category, setCategory] = useState<Category | "any">("any"), [budget, setBudget] = useState(""), [city, setCity] = useState("");
  const [error, setError] = useState("");

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (text.trim().length < 3) { setError("Escribí qué buscás (mínimo 3 letras)."); return; }
    setError("");
    actions.addSearch({ text: text.trim(), category, maxBudget: budget ? ars(Number(budget)) : 0, city: city.trim() || undefined });
    setText(""); setBudget(""); setCity(""); setCategory("any");
  }

  return (
    <>
      <PageHeader title="Estoy buscando" fallback="/perfil" />
      <p className="mb-5 text-ink-soft">Contanos qué querés y, cuando alguien publique algo compatible, te avisamos.</p>
      <form onSubmit={add} noValidate className="space-y-4">
        <Field id="text" label="¿Qué estás buscando?" error={error}><Input id="text" value={text} maxLength={80} onChange={(e) => setText(e.target.value)} placeholder="Ej.: Nike Air Force talle 42" aria-invalid={!!error} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="cat" label="Categoría"><Select id="cat" value={category} onChange={(e) => setCategory(e.target.value as Category | "any")}><option value="any">Cualquiera</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
          <Field id="budget" label="Presupuesto máx."><Input id="budget" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value.replace(/\D/g, ""))} placeholder="$" /></Field>
        </div>
        <Field id="city" label="Zona (opcional)"><Input id="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ej.: Palermo" /></Field>
        <Button type="submit" block>Guardar búsqueda</Button>
      </form>

      <h2 className="mb-2 mt-8 text-lg font-bold">Mis búsquedas</h2>
      {searches.length === 0 ? <Empty title="Todavía no guardaste búsquedas" /> : (
        <ul>
          {searches.map((s) => (
            <li key={s.id} className="flex items-center gap-3 border-b border-line py-3">
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{s.text}</span>
                <span className="block text-sm text-ink-soft">{s.category === "any" ? "Cualquier categoría" : s.category}{s.maxBudget ? ` · hasta ${formatArs(s.maxBudget)}` : ""}{s.city ? ` · ${s.city}` : ""}</span></span>
              <button type="button" onClick={() => actions.removeSearch(s.id)} aria-label={`Eliminar búsqueda ${s.text}`} className="press tap grid place-items-center rounded-full hover:bg-sunken"><Trash2 className="h-5 w-5" aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 space-y-3">
        <Notice tone="violet">Las búsquedas se guardan en tu dispositivo en esta versión. Las alertas por notificación llegan con Smart Match en la Fase 5.</Notice>
        <ButtonLink href="/smart-match" variant="secondary" block>Ver coincidencias</ButtonLink>
      </div>
    </>
  );
}
