import { PageHeader } from "@/components/chrome";
import { OrdersList } from "@/components/orders-list";
import { DemoTag } from "@/components/ui";

export const metadata = { title: "Mis ventas" };
export default function Page() {
  return (<><PageHeader title="Mis ventas" fallback="/perfil" right={<DemoTag label="Ejemplo" />} /><OrdersList role="sell" /></>);
}
