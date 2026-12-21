import Link from "next/link";
import { Bell, ChevronRight, Search, Sparkles, Zap } from "lucide-react";
import { Logo } from "@/components/logo";
import { ProductCard } from "@/components/product";
import { ButtonLink, DemoTag, Section } from "@/components/ui";
import { CATEGORIES, NOTIFICATIONS, PRODUCTS } from "@/lib/demo-data";

const unread = NOTIFICATIONS.filter((n) => n.unread).length;

export default function Inicio() {
  return (
    <div className="space-y-7">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/notificaciones" className="press tap relative grid place-items-center rounded-full hover:bg-sunken" aria-label={`Notificaciones, ${unread} sin leer`}>
          <Bell className="h-6 w-6" aria-hidden="true" />
          {unread > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-coral-600 ring-2 ring-paper" />}
        </Link>
      </header>

      <div className="space-y-2">
        <h1 className="text-[2rem] font-extrabold leading-[1.1] tracking-tight">Comprá y vendé de segunda mano, <span className="text-coral-600">fácil y seguro.</span></h1>
        <p className="text-ink-soft">Ropa, tecnología, juegos y mucho más.</p>
      </div>

      <Link href="/buscar" className="tap flex items-center gap-3 rounded-full border border-line bg-surface px-4 text-ink-soft"><Search className="h-5 w-5" aria-hidden="true" />¿Qué estás buscando?</Link>

      <nav aria-label="Categorías" className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar">
        {CATEGORIES.map((c) => <Link key={c} href={`/explorar?categoria=${encodeURIComponent(c)}`} className="press tap flex shrink-0 items-center rounded-full bg-sunken px-4 text-sm font-semibold">{c}</Link>)}
        <Link href="/categorias" className="press tap flex shrink-0 items-center gap-1 rounded-full px-3 text-sm font-semibold text-coral-700">Ver todas <ChevronRight className="h-4 w-4" aria-hidden="true" /></Link>
      </nav>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/vender" className="press rounded-[var(--radius-card)] bg-coral-600 p-4 text-white">
          <Sparkles className="mb-6 h-6 w-6" aria-hidden="true" />
          <p className="text-lg font-bold leading-tight">Vendé con ayuda de IA</p>
          <p className="mt-1 text-sm text-white/90">Una foto y te armamos la publicación.</p>
        </Link>
        <Link href="/smart-match" className="press rounded-[var(--radius-card)] bg-violet-50 p-4">
          <Zap className="mb-6 h-6 w-6 text-violet-600" aria-hidden="true" />
          <p className="text-lg font-bold leading-tight">Smart Match</p>
          <p className="mt-1 text-sm text-ink-soft">Te avisamos cuando aparece lo que buscás.</p>
        </Link>
      </div>

      <Section title="Novedades cerca tuyo" action={<Link href="/explorar" className="tap inline-flex items-center text-sm font-semibold text-coral-700">Ver todo</Link>}>
        <DemoTag label="Productos de ejemplo" />
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5">
          {PRODUCTS.slice(0, 6).map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
        </ul>
        <ButtonLink href="/explorar" variant="secondary" block>Explorar todo</ButtonLink>
      </Section>
    </div>
  );
}
