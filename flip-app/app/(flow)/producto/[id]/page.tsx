import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, MapPin, ShieldCheck, Truck } from "lucide-react";
import { PageHeader } from "@/components/chrome";
import { FavButton, Price, ProductImage } from "@/components/product";
import { Avatar, Badge, ButtonLink, DemoTag, Stars } from "@/components/ui";
import { ME_ID, SHIPPING_DEMO, product, seller } from "@/lib/demo-data";
import { breakdown, formatArs } from "@/lib/money";

export default async function Producto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = product(id);
  if (!p) notFound();
  const s = seller(p.sellerId)!;
  const mine = p.sellerId === ME_ID;
  const b = breakdown(p.price, SHIPPING_DEMO);
  return (
    <>
      <PageHeader title="" right={<FavButton id={p.id} className="h-11 w-11" />} />
      <div className="space-y-5 pb-28">
        <ProductImage product={p} large className="-mx-5 aspect-[1/1] sm:rounded-none" />
        <div className="space-y-1.5">
          <div className="flex items-center gap-2"><Badge tone="violet">{p.condition}</Badge><DemoTag label="Producto de ejemplo" /></div>
          <h1 className="text-2xl font-extrabold tracking-tight">{p.title}</h1>
          <p className="text-ink-soft">{[p.brand !== "Sin marca" && p.brand, p.size && `Talle ${p.size}`].filter(Boolean).join(" · ")}</p>
          <Price product={p} big />
        </div>
        <p className="leading-relaxed">{p.description}</p>

        <Link href={`/u/${s.id}`} className="tap flex items-center gap-3 rounded-[var(--radius-card)] border border-line p-3.5">
          <Avatar name={s.name} size={48} />
          <span className="flex-1">
            <span className="flex items-center gap-1 font-bold">{s.name}{s.verified && <BadgeCheck className="h-4 w-4 text-violet-600" aria-label="Verificado" />}</span>
            <span className="flex items-center gap-2 text-sm text-ink-soft"><Stars value={s.rating} />{s.sales} ventas</span>
          </span>
        </Link>
        <p className="flex items-center gap-2 text-sm text-ink-soft"><MapPin className="h-4 w-4" aria-hidden="true" />{p.city} · a {p.distanceKm.toString().replace(".", ",")} km</p>

        <ul className="space-y-3 rounded-[var(--radius-card)] bg-violet-50 p-4 text-sm">
          <li className="flex gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" aria-hidden="true" /><span><b>Compra protegida.</b> Tu pago queda resguardado hasta que confirmás la recepción. Tarifa: {formatArs(b.buyerProtection + b.fixedFee, { cents: true })} en esta compra.</span></li>
          <li className="flex gap-3"><Truck className="mt-0.5 h-5 w-5 shrink-0 text-violet-600" aria-hidden="true" /><span><b>Envío a todo el país.</b> Cotización de ejemplo: {formatArs(SHIPPING_DEMO)}. Se calcula con el operador real desde la Fase 7.</span></li>
        </ul>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-[480px] border-t border-line bg-paper/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        {mine ? (
          <ButtonLink href={`/vender/editar/${p.id}`} variant="secondary" block>Editar publicación</ButtonLink>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <ButtonLink href={`/oferta/${p.id}`} variant="outline">Hacer oferta</ButtonLink>
            <ButtonLink href={`/checkout/${p.id}`}>Comprar</ButtonLink>
          </div>
        )}
      </div>
    </>
  );
}
