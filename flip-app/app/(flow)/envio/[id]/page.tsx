import { notFound } from "next/navigation";
import { PageHeader } from "@/components/chrome";
import { ProductImage } from "@/components/product";
import { Badge, DemoTag, Notice, Timeline } from "@/components/ui";
import { ORDERS, SHIPPING_STEPS, product } from "@/lib/demo-data";

export const metadata = { title: "Seguimiento" };
export default async function Envio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = ORDERS.find((x) => x.id === id);
  if (!o) notFound();
  const p = product(o.productId)!;
  return (
    <>
      <PageHeader title="Seguimiento de envío" fallback="/compras" right={<DemoTag label="Ejemplo" />} />
      <div className="space-y-6">
        <div className="flex items-center gap-3"><ProductImage product={p} className="h-16 w-16 shrink-0 rounded-xl" /><div><p className="font-semibold">{p.title}</p><p className="text-sm text-ink-soft">{o.step === 3 ? "Entregado" : `Llega: ${o.eta}`}</p></div></div>
        <div className="flex flex-wrap items-center gap-2 text-sm"><Badge tone="neutral">{o.carrier}</Badge><span className="text-ink-soft">Código: {o.tracking}</span></div>
        <Timeline steps={SHIPPING_STEPS} current={o.step} />
        <Notice tone="violet" title="Confirmá la recepción">Cuando lo recibas, confirmá que está todo bien y liberamos el pago al vendedor. Si hay un problema, podés iniciar un reclamo desde Reclamos y devoluciones.</Notice>
      </div>
    </>
  );
}
