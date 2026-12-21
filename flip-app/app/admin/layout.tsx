import { notFound } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata = { title: "Administración", robots: { index: false, follow: false } };

/**
 * Fase 1: el panel NO tiene autenticación todavía. Para no exponerlo por error,
 * solo existe en desarrollo o si se define FLIP_DEMO_ADMIN. En la Fase 2 se protege
 * con rol "admin" verificado en el servidor + MFA (ver docs/SECURITY.md).
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await connection(); // leer el entorno en cada request, no en el build
  if (process.env.NODE_ENV === "production" && !process.env.FLIP_DEMO_ADMIN) notFound();
  return (
    <div className="min-h-dvh bg-paper">
      <header className="flex items-center justify-between border-b border-line px-6 py-3">
        <span className="flex items-center gap-3"><Logo /><span className="rounded-md bg-ink px-2 py-0.5 text-xs font-bold text-white">ADMIN</span></span>
        <Link href="/" className="text-sm font-semibold text-coral-700 underline">Volver a la app</Link>
      </header>
      <main id="main" className="mx-auto max-w-5xl space-y-8 px-6 py-8">{children}</main>
    </div>
  );
}
