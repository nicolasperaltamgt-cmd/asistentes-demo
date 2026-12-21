import Link from "next/link";
import { Search } from "lucide-react";
import { Catalog } from "@/components/catalog";

export const metadata = { title: "Explorar" };
export default async function Explorar({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-extrabold tracking-tight">Explorar</h1>
      <Link href="/buscar" className="tap flex items-center gap-3 rounded-full border border-line bg-surface px-4 text-ink-soft"><Search className="h-5 w-5" aria-hidden="true" />¿Qué estás buscando?</Link>
      <Catalog initialCategory={categoria} />
    </div>
  );
}
