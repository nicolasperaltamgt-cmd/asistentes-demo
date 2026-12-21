"use client";
import Link from "next/link";
import { Heart, Shirt, Smartphone, Gamepad2, Headphones, Armchair, Dumbbell, type LucideIcon } from "lucide-react";
import { formatArs } from "@/lib/money";
import { actions, useLocal } from "@/lib/store";
import type { Category, DemoProduct } from "@/lib/demo-data";

const ICONS: Record<Category, LucideIcon> = { Ropa: Shirt, Tecnología: Smartphone, Videojuegos: Gamepad2, Accesorios: Headphones, Hogar: Armchair, Deportes: Dumbbell };
const TINTS = ["bg-[#efe9e2]", "bg-[#f1ece6]", "bg-[#e9e6ef]", "bg-[#ece8e1]"];

/** Marcador de posición de foto: se reemplaza por la imagen real subida a Storage (Fase 3). */
export function ProductImage({ product, className = "", large }: { product: DemoProduct; className?: string; large?: boolean }) {
  const Icon = ICONS[product.category];
  const tint = TINTS[Number(product.id.replace(/\D/g, "")) % TINTS.length];
  return (
    <div role="img" aria-label={`Foto de ejemplo de ${product.title}`} className={`relative grid place-items-center overflow-hidden ${tint} ${className}`}>
      <Icon className={`${large ? "h-24 w-24" : "h-12 w-12"} text-ink/25`} strokeWidth={1.25} aria-hidden="true" />
      {large && <span className="absolute bottom-3 left-3 rounded-md bg-white/80 px-2 py-0.5 text-xs font-medium text-ink-soft">Foto de ejemplo</span>}
    </div>
  );
}

export function FavButton({ id, className = "" }: { id: string; className?: string }) {
  const { favorites } = useLocal();
  const on = favorites.includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? "Quitar de favoritos" : "Guardar en favoritos"}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); actions.toggleFavorite(id); }}
      className={`press tap grid place-items-center rounded-full bg-white/90 ${className}`}>
      <Heart className={`h-5 w-5 ${on ? "fill-coral-500 text-coral-500" : "text-ink"}`} aria-hidden="true" />
    </button>
  );
}

export function Price({ product, big }: { product: DemoProduct; big?: boolean }) {
  const off = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-extrabold tracking-tight ${big ? "text-3xl" : "text-[17px]"}`}>{formatArs(product.price)}</span>
      {product.oldPrice && <>
        <s className="text-sm text-ink-soft"><span className="sr-only">Precio anterior </span>{formatArs(product.oldPrice)}</s>
        <span className="text-sm font-bold text-coral-700">−{off} %</span>
      </>}
    </p>
  );
}

export function ProductCard({ product }: { product: DemoProduct }) {
  return (
    <Link href={`/producto/${product.id}`} className="group block">
      <div className="relative">
        <ProductImage product={product} className="aspect-[4/5] rounded-[var(--radius-card)] transition-transform duration-200 group-active:scale-[0.985]" />
        <FavButton id={product.id} className="absolute right-2 top-2 h-10 w-10" />
      </div>
      <div className="mt-2 space-y-0.5 px-0.5">
        <p className="truncate text-[15px] font-semibold">{product.title}</p>
        <p className="truncate text-sm text-ink-soft">{product.size ? `Talle ${product.size} · ` : ""}{product.condition}</p>
        <Price product={product} />
      </div>
    </Link>
  );
}
