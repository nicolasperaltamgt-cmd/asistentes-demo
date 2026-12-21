import { notFound } from "next/navigation";
import { OfferForm } from "@/components/offer-form";
import { PageHeader } from "@/components/chrome";
import { product } from "@/lib/demo-data";

export const metadata = { title: "Hacer oferta" };
export default async function Oferta({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = product(id);
  if (!p) notFound();
  return (<><PageHeader title="Hacer oferta" /><OfferForm product={p} /></>);
}
