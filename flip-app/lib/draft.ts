"use client";
import { useSyncExternalStore } from "react";

/** Borrador de publicación en memoria (Fase 1). Las fotos son URLs locales del navegador. */
export interface Draft { photos: { url: string; name: string }[] }
let draft: Draft = { photos: [] };
const subs = new Set<() => void>();
const emit = () => subs.forEach((s) => s());

export const useDraft = () => useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => draft, () => draft);

export const MAX_PHOTOS = 8;
export const MAX_BYTES = 8 * 1024 * 1024;
export const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

/** Validación de cliente (UX). La validación real de tipo/tamaño/contenido se repite en el servidor en la Fase 3. */
export function addFiles(files: FileList | File[]): string[] {
  const errors: string[] = [];
  const next = [...draft.photos];
  for (const f of Array.from(files)) {
    if (next.length >= MAX_PHOTOS) { errors.push(`Máximo ${MAX_PHOTOS} fotos.`); break; }
    if (!ALLOWED.includes(f.type)) { errors.push(`${f.name}: solo JPG, PNG o WebP.`); continue; }
    if (f.size > MAX_BYTES) { errors.push(`${f.name}: supera los 8 MB.`); continue; }
    next.push({ url: URL.createObjectURL(f), name: f.name });
  }
  draft = { photos: next }; emit();
  return errors;
}
export function removePhoto(i: number) {
  const p = draft.photos[i]; if (p) URL.revokeObjectURL(p.url);
  draft = { photos: draft.photos.filter((_, n) => n !== i) }; emit();
}
export function clearDraft() { draft.photos.forEach((p) => URL.revokeObjectURL(p.url)); draft = { photos: [] }; emit(); }
