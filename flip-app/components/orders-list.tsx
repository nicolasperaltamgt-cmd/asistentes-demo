import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ProductImage } from "@/components/product";
import { Badge, Empty } from "@/components/ui";
import { ORDERS, SHIPPING_STEPS, product, seller } from "@/lib/demo-data";
import { formatArs } from "@/lib/money";

export function OrdersList({ role }: { role: "buy" | "sell" }) {
  const list = ORDERS.filter((o) => o.role === role);
  if (!list.length) return <Empty title={role === "buy" ? "Todavía no compraste nada" : "Todavía no vendiste nada"} />;
  return (
    <ul>
      {list.map((o) => {
        const p = product(o.productId)!;
        return (
          <li key={o.id}>
            <Link href={`/envio/${o.id}`} className="tap flex items-center gap-3 border-b border-line py-3.5">
              <ProductImage product={p} className="h-16 w-16 shrink-0 rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{p.title}</span>
                <span className="block text-sm text-ink-soft">{role === "buy" ? "Vendedor" : "Comprador"}: {seller(o.counterpartId)!.name} · {formatArs(o.amount)}</span>
                <Badge tone={o.step === 3 ? "ok" : "violet"}>{SHIPPING_STEPS[o.step]}</Badge>
              </span>
              <ChevronRight className="h-5 w-5 text-ink-soft" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
