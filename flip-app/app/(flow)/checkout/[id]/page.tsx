import { notFound } from "next/navigation";
import { PageHeader } from "@/components/chrome";
import { ProductImage } from "@/components/product";
import { ButtonLink, DemoTag, Notice } from "@/components/ui";
import { CHATS, SHIPPING_DEMO, product, seller } from "@/lib/demo-data";
import { breakdown, formatArs } from "@/lib/money";

export const metadata = { title: "Checkout" };
export default async function Checkout({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ precio?: string }> }) {
  const { id } = await params;
  const { precio } = await searchParams;
  const p = product(id);
  if (!p) notFound();
  // Nunca se confía en un precio recibido por URL. Solo se acepta un monto que coincida con una
  // contraoferta existente para este producto (en la Fase 6 se verifica contra la oferta aceptada en la base).
  const n = Number(precio);
  const agreed = CHATS.some((c) => c.productId === p.id && c.counterOffer === n);
  const price = agreed && n < p.price ? n : p.price;
  const b = breakdown(price, SHIPPING_DEMO);
  const rows: [string, number][] = [["Producto", b.itemPrice], ["Protección FLIP", b.buyerProtection], ["Cargo por operación", b.fixedFee], ["Envío (cotización de ejemplo)", b.shipping]];
  return (
    <>
      <PageHeader title="Resumen de compra" />
      <div className="space-y-5">
        <div className="flex items-center gap-3"><ProductImage product={p} className="h-16 w-16 rounded-xl" /><div><p className="font-semibold">{p.title}</p><p className="text-sm text-ink-soft">Vendedor: {seller(p.sellerId)!.name}</p></div></div>
        <dl className="space-y-2.5 border-y border-line py-4">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-ink-soft">{k}</dt><dd className="font-semibold">{formatArs(v, { cents: true })}</dd></div>)}
          <div className="flex justify-between gap-4 pt-2 text-lg"><dt className="font-bold">Total</dt><dd className="font-extrabold">{formatArs(b.buyerTotal, { cents: true })}</dd></div>
        </dl>
        <Notice tone="violet" title="El vendedor recibe el 100 % del precio">{formatArs(b.sellerPayout)}. FLIP no cobra comisión de venta; la protección la paga el comprador. Los porcentajes son configurables y de ejemplo.</Notice>
        <Notice tone="warn" title="Pago en entorno de pruebas">No se cobra dinero real ni se piden datos de tarjeta. Los pagos reales requieren un proveedor autorizado y revisión previa (Fase 7).</Notice>
        <div className="flex items-center gap-2"><DemoTag label="Operación simulada" /></div>
        <ButtonLink href={`/compra/confirmada?precio=${price}&p=${p.id}`} block>Confirmar compra de prueba</ButtonLink>
      </div>
    </>
  );
}
