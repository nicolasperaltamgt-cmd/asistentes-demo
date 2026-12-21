import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck } from "lucide-react";
import { PageHeader } from "@/components/chrome";
import { ProductCard } from "@/components/product";
import { Avatar, DemoTag, Section, Stars } from "@/components/ui";
import { PRODUCTS, USERS } from "@/lib/demo-data";

export default async function Perfil({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = USERS[id];
  if (!u) notFound();
  const items = PRODUCTS.filter((p) => p.sellerId === u.id);
  return (
    <>
      <PageHeader title="Perfil" />
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar name={u.name} size={72} />
          <div>
            <h1 className="flex items-center gap-1.5 text-2xl font-extrabold tracking-tight">{u.name}{u.verified && <BadgeCheck className="h-5 w-5 text-violet-600" aria-label="Identidad verificada" />}</h1>
            <p className="text-sm text-ink-soft">{u.city} · miembro desde {u.since}</p>
            <Link href="/resenas" className="mt-1 inline-flex items-center gap-2"><Stars value={u.rating} /><span className="text-sm text-ink-soft underline">{u.reviews} reseñas</span></Link>
          </div>
        </div>
        <DemoTag label="Perfil de ejemplo" />
        <Section title={`En venta (${items.length})`}>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-5">{items.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>
        </Section>
      </div>
    </>
  );
}
