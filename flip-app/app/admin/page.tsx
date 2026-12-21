import { AlertTriangle } from "lucide-react";
import { Badge, Notice } from "@/components/ui";
import { SHIPPING_DEMO } from "@/lib/demo-data";
import { ars, breakdown, DEFAULT_FEES, formatArs } from "@/lib/money";

const KPIS = ["Usuarios activos", "Publicaciones activas", "Ventas completadas", "Conversión", "Tiempo medio hasta la venta", "Ingresos", "Costos", "Retención"];
const MODULES: [string, string][] = [
  ["Usuarios", "Fase 2"], ["Publicaciones", "Fase 3"], ["Productos denunciados", "Fase 8"], ["Transacciones", "Fase 7"], ["Pagos", "Fase 7"], ["Envíos", "Fase 7"],
  ["Reclamos y devoluciones", "Fase 8"], ["Fraude", "Fase 8"], ["Comisiones y tarifas", "Fase 7"], ["Métricas", "Fase 9"], ["Configuración del marketplace", "Fase 2"],
];
const SAMPLE_PRICES = [10_000, 25_000, 65_000, 110_000, 290_000, 650_000].map(ars);

export default function Admin() {
  const rows = SAMPLE_PRICES.map((p) => breakdown(p, SHIPPING_DEMO));
  const negatives = rows.filter((r) => r.negativeMargin).length;
  return (
    <>
      <Notice tone="warn" title="Panel sin protección y sin datos reales">Es una maqueta de la Fase 1. No hay usuarios, ventas ni métricas reales, y por eso las métricas se muestran vacías en lugar de inventar cifras.</Notice>

      <section aria-labelledby="kpi"><h1 id="kpi" className="mb-3 text-2xl font-extrabold">Métricas del MVP</h1>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {KPIS.map((k) => <li key={k} className="rounded-[var(--radius-card)] border border-line p-4"><p className="text-sm text-ink-soft">{k}</p><p className="text-2xl font-extrabold text-ink-soft">—</p><p className="text-xs text-ink-soft">Sin datos (Fase 9)</p></li>)}
        </ul>
      </section>

      <section aria-labelledby="mod"><h2 id="mod" className="mb-3 text-xl font-bold">Módulos</h2>
        <ul className="grid gap-2 sm:grid-cols-3">{MODULES.map(([m, f]) => <li key={m} className="flex items-center justify-between rounded-xl bg-sunken px-4 py-3 font-semibold">{m}<Badge tone="neutral">{f}</Badge></li>)}</ul>
      </section>

      <section aria-labelledby="fees" className="space-y-3">
        <h2 id="fees" className="text-xl font-bold">Simulador de rentabilidad por operación</h2>
        <p className="text-ink-soft">Calculado con la lógica real de <code>lib/money.ts</code> y parámetros de ejemplo (protección {DEFAULT_FEES.buyerProtectionBps / 100} % + {formatArs(DEFAULT_FEES.fixedFee, { cents: true })} fijos, procesamiento {DEFAULT_FEES.processingBps / 100} %, impuesto {DEFAULT_FEES.taxBps / 100} %, envío {formatArs(SHIPPING_DEMO)} trasladado al comprador). Los porcentajes son supuestos a validar.</p>
        {negatives > 0 && <p role="alert" className="flex items-center gap-2 rounded-xl bg-danger-soft px-4 py-3 font-semibold text-danger"><AlertTriangle className="h-5 w-5" aria-hidden="true" />{negatives} {negatives === 1 ? "precio simulado deja" : "precios simulados dejan"} margen negativo: revisar cargo fijo mínimo.</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">Rentabilidad simulada por precio de venta</caption>
            <thead><tr className="border-b border-line text-ink-soft">{["Precio", "Paga el comprador", "Recibe el vendedor", "Ingreso FLIP", "Procesamiento", "Impuesto", "Margen"].map((h) => <th key={h} scope="col" className="py-2 pr-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.itemPrice} className="border-b border-line">
                  <td className="py-2.5 pr-3 font-semibold">{formatArs(r.itemPrice)}</td><td className="pr-3">{formatArs(r.buyerTotal, { cents: true })}</td><td className="pr-3">{formatArs(r.sellerPayout)}</td>
                  <td className="pr-3">{formatArs(r.platformRevenue, { cents: true })}</td><td className="pr-3">{formatArs(r.processingCost, { cents: true })}</td><td className="pr-3">{formatArs(r.taxCost, { cents: true })}</td>
                  <td className="pr-3">{r.negativeMargin ? <Badge tone="danger">{formatArs(r.margin, { cents: true })} · negativo</Badge> : <Badge tone="ok">{formatArs(r.margin, { cents: true })}</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
