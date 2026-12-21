import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { Badge, DemoTag } from "@/components/ui";
import { NOTIFICATIONS } from "@/lib/demo-data";

export const metadata = { title: "Notificaciones" };
export default function Notificaciones() {
  return (
    <>
      <PageHeader title="Notificaciones" right={<DemoTag label="Ejemplo" />} />
      <ul>
        {NOTIFICATIONS.map((n) => (
          <li key={n.id}>
            <Link href={n.href} className="tap block border-b border-line py-3.5">
              <span className="flex items-center justify-between gap-2"><span className="font-semibold">{n.title}</span><span className="shrink-0 text-xs text-ink-soft">{n.when}</span></span>
              <span className="block text-sm text-ink-soft">{n.body}</span>
              {n.unread && <Badge tone="coral">Nueva</Badge>}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
