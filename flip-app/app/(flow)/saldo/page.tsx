import { PageHeader } from "@/components/chrome";
import { Badge, DemoTag, Notice } from "@/components/ui";
import { LEDGER } from "@/lib/demo-data";
import { formatArs } from "@/lib/money";

export const metadata = { title: "Saldo" };
export default function Saldo() {
  const avail = LEDGER.filter((l) => l.state === "Disponible").reduce((n, l) => n + l.amount, 0);
  const held = LEDGER.filter((l) => l.state.startsWith("Retenido")).reduce((n, l) => n + l.amount, 0);
  return (
    <>
      <PageHeader title="Saldo y liquidaciones" fallback="/perfil" right={<DemoTag label="Ejemplo" />} />
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-[var(--radius-card)] bg-coral-50 p-4"><p className="text-ink-soft">Disponible</p><p className="text-2xl font-extrabold">{formatArs(avail)}</p></div>
          <div className="rounded-[var(--radius-card)] bg-sunken p-4"><p className="text-ink-soft">Retenido</p><p className="text-2xl font-extrabold">{formatArs(held)}</p></div>
        </div>
        <Notice tone="violet" title="Cómo se liquida">El dinero queda retenido hasta que el comprador confirma la recepción. Los retiros se harán a través de un proveedor de pagos autorizado; todavía no está contratado, por eso no hay botón de retiro.</Notice>
        <ul>
          {LEDGER.map((l) => (
            <li key={l.id} className="flex items-start justify-between gap-3 border-b border-line py-3.5">
              <span><span className="block font-semibold">{l.label}</span><span className="text-sm text-ink-soft">{l.when}</span><br /><Badge tone={l.state === "Disponible" || l.state === "Acreditado" ? "ok" : "warn"}>{l.state}</Badge></span>
              <span className={`font-bold ${l.amount < 0 ? "text-ink-soft" : ""}`}>{l.amount < 0 ? "−" : "+"}{formatArs(Math.abs(l.amount))}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
