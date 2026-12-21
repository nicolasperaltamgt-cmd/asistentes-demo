import { PageHeader } from "@/components/chrome";
import { ButtonLink, Notice, Timeline } from "@/components/ui";

export const metadata = { title: "Reclamos y devoluciones" };
const STEPS = ["Abrís el reclamo (hasta 72 h tras recibir)", "El vendedor responde y se acuerda una solución", "Si no hay acuerdo, FLIP revisa la evidencia", "Reembolso, devolución o cierre del reclamo"];
const REASONS = ["No llegó el producto", "Llegó distinto a lo publicado", "Llegó dañado", "Sospecha de falsificación"];

export default function Reclamos() {
  return (
    <>
      <PageHeader title="Reclamos y devoluciones" fallback="/perfil" />
      <div className="space-y-6">
        <Notice tone="warn" title="Disponible en la Fase 8">Hoy no podés iniciar reclamos porque no hay compras reales. Así funcionará FLIP Protect:</Notice>
        <section><h2 className="mb-3 text-lg font-bold">Proceso</h2><Timeline steps={STEPS} current={-1} /></section>
        <section><h2 className="mb-2 text-lg font-bold">Motivos que cubre</h2><ul className="list-disc space-y-1 pl-5">{REASONS.map((r) => <li key={r}>{r}</li>)}</ul></section>
        <p className="text-sm text-ink-soft">Los plazos son propuestos y deben validarse legalmente antes del lanzamiento.</p>
        <ButtonLink href="/ayuda" variant="secondary" block>Ir al centro de ayuda</ButtonLink>
      </div>
    </>
  );
}
