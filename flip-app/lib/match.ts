import type { Category } from "./demo-data.ts";

export interface WantedSearch {
  id: string;
  text: string;
  category: Category | "any";
  /** Presupuesto máximo en centavos; 0 = sin tope. */
  maxBudget: number;
  /** Zona preferida (texto libre); vacío = cualquiera. */
  city?: string;
  createdAt: number;
}

export interface Matchable {
  title: string;
  brand?: string;
  category: Category;
  price: number;
  city?: string;
}

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/**
 * Coincidencia determinística y explicable: la categoría debe ser compatible,
 * el precio no debe superar el presupuesto y todas las palabras de la búsqueda
 * (≥3 letras) deben aparecer en título/marca. Sin puntajes opacos en el MVP.
 */
export function matches(search: WantedSearch, item: Matchable): boolean {
  if (search.category !== "any" && search.category !== item.category) return false;
  if (search.maxBudget > 0 && item.price > search.maxBudget) return false;
  if (search.city && !norm(item.city ?? "").includes(norm(search.city))) return false;
  const hay = norm(`${item.title} ${item.brand ?? ""}`);
  const words = norm(search.text).split(/\s+/).filter((w) => w.length >= 3);
  if (words.length === 0) return false;
  return words.every((w) => hay.includes(w));
}
