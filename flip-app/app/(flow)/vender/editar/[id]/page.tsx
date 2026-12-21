import { notFound } from "next/navigation";
import { ListingForm } from "@/components/listing-form";
import { PageHeader } from "@/components/chrome";
import { ME_ID, product } from "@/lib/demo-data";

export const metadata = { title: "Editar publicación" };
export default async function Editar({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = product(id);
  if (!p || p.sellerId !== ME_ID) notFound(); // solo el dueño edita (regla que se aplicará con RLS en Fase 2)
  return (
    <>
      <PageHeader title="Editar publicación" fallback="/perfil/publicaciones" />
      <ListingForm mode="edit" initial={{ title: p.title, brand: p.brand === "Sin marca" ? "" : p.brand, description: p.description, category: p.category, condition: p.condition, size: p.size ?? "", price: String(p.price / 100) }} />
    </>
  );
}
