import Link from "next/link";
import { BadgeCheck, ChevronRight, CircleHelp, Heart, Package, Receipt, Settings, ShieldCheck, Star, Tag, Wallet, TriangleAlert } from "lucide-react";
import { Avatar, DemoTag, Stars } from "@/components/ui";
import { LEDGER, ME_ID, PRODUCTS, USERS } from "@/lib/demo-data";
import { formatArs } from "@/lib/money";

export const metadata = { title: "Perfil" };
const me = USERS[ME_ID]!;
const available = LEDGER.filter((l) => l.state === "Disponible").reduce((n, l) => n + l.amount, 0);

const LINKS = [
  { href: "/perfil/publicaciones", icon: Tag, label: "Mis publicaciones" },
  { href: "/favoritos", icon: Heart, label: "Favoritos" },
  { href: "/compras", icon: Package, label: "Mis compras" },
  { href: "/ventas", icon: Receipt, label: "Mis ventas" },
  { href: "/estoy-buscando", icon: Star, label: "Estoy buscando" },
  { href: "/reclamos", icon: TriangleAlert, label: "Reclamos y devoluciones" },
  { href: "/ayuda", icon: CircleHelp, label: "Centro de ayuda" },
  { href: "/configuracion", icon: Settings, label: "Configuración" },
];

export default function Perfil() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar name={me.name} size={72} />
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-1.5 text-2xl font-extrabold tracking-tight">{me.name}<BadgeCheck className="h-5 w-5 text-violet-600" aria-label="Verificado" /></h1>
          <p className="text-sm text-ink-soft">@{me.handle} · desde {me.since}</p>
          <Link href="/resenas" className="mt-1 inline-flex items-center gap-2"><Stars value={me.rating} /><span className="text-sm text-ink-soft underline">{me.reviews} reseñas</span></Link>
        </div>
      </div>
      <DemoTag label="Perfil de ejemplo" />

      <div className="grid grid-cols-2 gap-3">
        <Link href="/saldo" className="press rounded-[var(--radius-card)] bg-coral-50 p-4">
          <Wallet className="mb-3 h-5 w-5 text-coral-700" aria-hidden="true" />
          <p className="text-sm text-ink-soft">Saldo disponible</p>
          <p className="text-xl font-extrabold tracking-tight">{formatArs(available)}</p>
        </Link>
        <Link href="/ayuda#protect" className="press rounded-[var(--radius-card)] bg-violet-50 p-4">
          <ShieldCheck className="mb-3 h-5 w-5 text-violet-600" aria-hidden="true" />
          <p className="text-sm text-ink-soft">FLIP Protect</p>
          <p className="text-xl font-extrabold tracking-tight">En todas tus compras</p>
        </Link>
      </div>

      <ul className="text-center text-sm">
        <li className="inline-block px-4"><b className="block text-lg">{PRODUCTS.filter((p) => p.sellerId === ME_ID).length}</b>publicaciones</li>
        <li className="inline-block border-x border-line px-4"><b className="block text-lg">{me.sales}</b>ventas</li>
        <li className="inline-block px-4"><b className="block text-lg">{me.reviews}</b>reseñas</li>
      </ul>

      <ul>
        {LINKS.map(({ href, icon: Icon, label }) => (
          <li key={href}><Link href={href} className="tap flex items-center gap-3 border-b border-line py-3.5 font-semibold last:border-0"><Icon className="h-5 w-5 text-ink-soft" aria-hidden="true" /><span className="flex-1">{label}</span><ChevronRight className="h-5 w-5 text-ink-soft" aria-hidden="true" /></Link></li>
        ))}
      </ul>
    </div>
  );
}
