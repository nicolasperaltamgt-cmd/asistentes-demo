import { ListingForm } from "@/components/listing-form";
import { PageHeader } from "@/components/chrome";
export const metadata = { title: "Publicación asistida" };
export default function Page() {
  return (<><PageHeader title="Publicá tu producto" fallback="/vender" /><ListingForm mode="new" /></>);
}
