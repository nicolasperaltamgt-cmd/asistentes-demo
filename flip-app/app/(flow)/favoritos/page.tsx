"use client";
import { PageHeader } from "@/components/chrome";
import { ProductCard } from "@/components/product";
import { ButtonLink, Empty } from "@/components/ui";
import { PRODUCTS } from "@/lib/demo-data";
import { useLocal } from "@/lib/store";

export default function Favoritos() {
  const { favorites } = useLocal();
  const list = PRODUCTS.filter((p) => favorites.includes(p.id));
  return (
    <>
      <PageHeader title="Favoritos" fallback="/perfil" />
      {list.length ? <ul className="grid grid-cols-2 gap-x-3 gap-y-5">{list.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>
        : <Empty title="Todavía no guardaste favoritos" action={<ButtonLink href="/explorar" variant="secondary">Explorar productos</ButtonLink>}>Tocá el corazón en un producto para guardarlo.</Empty>}
    </>
  );
}
