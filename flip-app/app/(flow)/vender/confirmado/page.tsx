"use client";
import { useEffect } from "react";
import { Check } from "lucide-react";
import { ButtonLink, Notice } from "@/components/ui";
import { clearDraft } from "@/lib/draft";

export default function Confirmado() {
  useEffect(() => () => clearDraft(), []);
  return (
    <div className="space-y-6 py-16 text-center">
      <span className="rise mx-auto grid h-20 w-20 place-items-center rounded-full bg-ok-soft text-ok"><Check className="h-10 w-10" strokeWidth={2.5} aria-hidden="true" /></span>
      <h1 className="text-3xl font-extrabold tracking-tight">Así se vería tu publicación confirmada</h1>
      <Notice tone="warn" title="Publicación de demostración">En esta versión no se guarda ni se muestra a otras personas. Las publicaciones reales llegan en la Fase 3.</Notice>
      <div className="space-y-2">
        <ButtonLink href="/vender" block>Cargar otro producto</ButtonLink>
        <ButtonLink href="/" variant="secondary" block>Volver al inicio</ButtonLink>
      </div>
    </div>
  );
}
