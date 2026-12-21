import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { ProductImage, Price } from "@/components/product";
import { ButtonLink, DemoTag } from "@/components/ui";
import { ME_ID, PRODUCTS } from "@/lib/demo-data";

export const metadata = { title: "Mis publicaciones" };
export default function Publicaciones() {
  const mine = PRODUCTS.filter((p) => p.sellerId === ME_ID);
  return (
    <>
      <PageHeader title="Mis publicaciones" fallback="/perfil" right={<DemoTag label="Ejemplo" />} />
      <ul>
        {mine.map((p) => (
          <li key={p.id} className="flex items-center gap-3 border-b border-line py-3">
            <Link href={`/producto/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
              <ProductImage product={p} className="h-16 w-16 shrink-0 rounded-xl" />
              <span className="min-w-0"><span className="block truncate font-semibold">{p.title}</span><Price product={p} /></span>
            </Link>
            <ButtonLink href={`/vender/editar/${p.id}`} variant="secondary" className="!px-4 !py-2 text-sm">Editar</ButtonLink>
          </li>
        ))}
      </ul>
      <div className="mt-6"><ButtonLink href="/vender" block>Publicar otro producto</ButtonLink></div>
    </>
  );
}
