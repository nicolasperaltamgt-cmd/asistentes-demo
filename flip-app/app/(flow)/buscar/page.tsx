import { Catalog } from "@/components/catalog";
import { PageHeader } from "@/components/chrome";
import { ButtonLink } from "@/components/ui";

export const metadata = { title: "Buscar" };
export default async function Buscar({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return (
    <>
      <PageHeader title="Buscar" />
      <Catalog initialQ={q ?? ""} searchBox />
      <div className="mt-8"><ButtonLink href="/estoy-buscando" variant="secondary" block>¿No lo encontrás? Avisame cuando aparezca</ButtonLink></div>
    </>
  );
}
