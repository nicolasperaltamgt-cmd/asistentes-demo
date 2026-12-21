import Link from "next/link";
import { ChevronRight, Shirt, Smartphone, Gamepad2, Headphones, Armchair, Dumbbell, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/chrome";
import { CATEGORIES, PRODUCTS, type Category } from "@/lib/demo-data";

const ICON: Record<Category, LucideIcon> = { Ropa: Shirt, Tecnología: Smartphone, Videojuegos: Gamepad2, Accesorios: Headphones, Hogar: Armchair, Deportes: Dumbbell };
export const metadata = { title: "Categorías" };

export default function Categorias() {
  return (
    <>
      <PageHeader title="Categorías" />
      <ul>
        {CATEGORIES.map((c) => {
          const Icon = ICON[c];
          return (
            <li key={c}>
              <Link href={`/explorar?categoria=${encodeURIComponent(c)}`} className="tap flex items-center gap-4 border-b border-line py-4">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-coral-50 text-coral-600"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                <span className="flex-1 font-semibold">{c}</span>
                <span className="text-sm text-ink-soft">{PRODUCTS.filter((p) => p.category === c).length} de ejemplo</span>
                <ChevronRight className="h-5 w-5 text-ink-soft" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
