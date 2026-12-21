import { PageHeader } from "@/components/chrome";
import { Avatar, DemoTag, Stars } from "@/components/ui";
import { REVIEWS, USERS } from "@/lib/demo-data";

export const metadata = { title: "Reseñas" };
export default function Resenas() {
  return (
    <>
      <PageHeader title="Reputación y reseñas" right={<DemoTag label="Ejemplo" />} />
      <p className="mb-4 text-ink-soft">Solo quienes completaron una compra pueden dejar una reseña (regla de la Fase 8).</p>
      <ul>
        {REVIEWS.map((r) => {
          const by = USERS[r.byId]!;
          return (
            <li key={r.id} className="flex gap-3 border-b border-line py-4">
              <Avatar name={by.name} />
              <div className="space-y-1"><p className="flex items-center gap-2 font-semibold">{by.name}<Stars value={r.stars} /></p><p>{r.text}</p><p className="text-sm text-ink-soft">{r.when}</p></div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
