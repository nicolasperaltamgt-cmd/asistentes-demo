"use client";
/**
 * Estado local de la Fase 1 (localStorage). Solo guarda preferencias de la
 * persona que prueba la demo en su propio dispositivo. En la Fase 2 se
 * reemplaza por tablas con RLS en PostgreSQL.
 */
import { useSyncExternalStore } from "react";
import type { WantedSearch } from "./match.ts";

export interface LocalState {
  favorites: string[];
  searches: WantedSearch[];
  /** chatId -> decisión sobre la contraoferta. */
  offers: Record<string, "accepted" | "rejected">;
  /** Ofertas enviadas por el usuario: productId -> monto (minor). */
  sentOffers: Record<string, number>;
  recent: string[];
}

const KEY = "flip.demo.v1";
const EMPTY: LocalState = { favorites: ["p3"], searches: [], offers: {}, sentOffers: {}, recent: [] };
let cache: LocalState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load(): LocalState {
  if (typeof window === "undefined") return EMPTY;
  if (loaded) return cache;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) cache = { ...EMPTY, ...(JSON.parse(raw) as Partial<LocalState>) };
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function commit(next: LocalState) {
  cache = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* cuota o modo privado */ }
  listeners.forEach((l) => l());
}

export function useLocal(): LocalState {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    load,
    () => EMPTY,
  );
}

export const actions = {
  toggleFavorite(id: string) {
    const s = load();
    commit({ ...s, favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id] });
  },
  addSearch(search: Omit<WantedSearch, "id" | "createdAt">) {
    const s = load();
    commit({ ...s, searches: [{ ...search, id: crypto.randomUUID(), createdAt: Date.now() }, ...s.searches] });
  },
  removeSearch(id: string) {
    const s = load();
    commit({ ...s, searches: s.searches.filter((x) => x.id !== id) });
  },
  decideOffer(chatId: string, d: "accepted" | "rejected") {
    const s = load();
    commit({ ...s, offers: { ...s.offers, [chatId]: d } });
  },
  sendOffer(productId: string, amount: number) {
    const s = load();
    commit({ ...s, sentOffers: { ...s.sentOffers, [productId]: amount } });
  },
  reset() { commit(EMPTY); },
};
