import { Check } from "lucide-react";
import { ButtonLink, Notice } from "@/components/ui";
import { ORDERS, product } from "@/lib/demo-data";
import { formatArs } from "@/lib/money";

export const metadata = { title: "Compra confirmada" };
export default async function Confirmada({ searchParams }: { searchParams: Promise<{ precio?: string; p?: string }> }) {
  const { precio, p } = await searchParams;
  const prod = p ? product(p) : undefined;
  const n = Number(precio);
  return (
    <div className="space-y-6 py-14 text-center">
      <span className="rise mx-auto grid h-20 w-20 place-items-center rounded-full bg-ok-soft text-ok"><Check className="h-10 w-10" strokeWidth={2.5} aria-hidden="true" /></span>
      <h1 className="text-3xl font-extrabold tracking-tight">Compra simulada confirmada</h1>
      {prod && Number.isSafeInteger(n) && n > 0 && n <= prod.price && <p className="text-ink-soft">{prod.title} · {formatArs(n)}</p>}
      <Notice tone="warn" title="Sin dinero real">Esta operación no generó ningún cobro, envío ni registro. Mostramos el seguimiento de un pedido de ejemplo.</Notice>
      <div className="space-y-2">
        <ButtonLink href={`/envio/${ORDERS[0]!.id}`} block>Ver seguimiento de ejemplo</ButtonLink>
        <ButtonLink href="/" variant="secondary" block>Seguir explorando</ButtonLink>
      </div>
    </div>
  );
}
