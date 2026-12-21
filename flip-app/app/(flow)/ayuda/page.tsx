import { PageHeader } from "@/components/chrome";

export const metadata = { title: "Centro de ayuda" };
const FAQ: { id?: string; q: string; a: string }[] = [
  { id: "protect", q: "¿Qué es FLIP Protect?", a: "Es el sistema que resguarda el pago hasta que el comprador recibe el producto y confirma que está bien. Si hay un problema, se abre un reclamo. En esta versión funciona solo como demostración." },
  { q: "¿Cuánto cuesta vender?", a: "Publicar es gratis y el objetivo es no cobrar comisión de venta. El comprador paga una tarifa de protección, que ves desglosada antes de pagar." },
  { q: "¿Cómo funciona la IA de publicaciones?", a: "Todavía no está conectada (Fase 4). Cuando lo esté, te sugerirá título, descripción y categoría; vos confirmás todo antes de publicar y nunca garantiza autenticidad, estado ni precio de mercado." },
  { q: "¿Qué es Smart Match?", a: "Guardás lo que buscás y, cuando se publica algo compatible, te avisamos. Solo usamos búsquedas reales de personas." },
  { q: "¿Se cobra dinero real?", a: "No. Todo el flujo de pagos y envíos es de prueba en esta versión." },
];
export default function Ayuda() {
  return (
    <>
      <PageHeader title="Centro de ayuda" fallback="/perfil" />
      <ul>
        {FAQ.map((f) => (
          <li key={f.q} id={f.id} className="border-b border-line">
            <details className="group">
              <summary className="tap flex cursor-pointer list-none items-center justify-between gap-3 py-4 font-semibold [&::-webkit-details-marker]:hidden">{f.q}<span aria-hidden="true" className="text-xl text-ink-soft transition-transform group-open:rotate-45">+</span></summary>
              <p className="pb-4 leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
