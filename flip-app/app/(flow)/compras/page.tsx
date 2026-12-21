import { PageHeader } from "@/components/chrome";
import { OrdersList } from "@/components/orders-list";
import { DemoTag } from "@/components/ui";

export const metadata = { title: "Mis compras" };
export default function Page() {
  return (<><PageHeader title="Mis compras" fallback="/perfil" right={<DemoTag label="Ejemplo" />} /><OrdersList role="buy" /></>);
}
