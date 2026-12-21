"use client";
import { useState } from "react";
import { Camera, ShieldCheck, Truck, type LucideIcon } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui";
import { Logo } from "@/components/logo";

const SLIDES: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Camera, title: "Sacá una foto y publicá", body: "Te ayudamos a escribir el título y la descripción. Vos revisás todo antes de publicar." },
  { icon: ShieldCheck, title: "Pagos protegidos", body: "Tu dinero queda resguardado hasta que el comprador recibe y confirma el producto." },
  { icon: Truck, title: "Envíos integrados", body: "Cotizá, imprimí la etiqueta y seguí el paquete sin salir de la app." },
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const s = SLIDES[i]!;
  const last = i === SLIDES.length - 1;
  return (
    <div className="flex min-h-dvh flex-col py-6">
      <div className="flex items-center justify-between"><Logo /><ButtonLink href="/registro" variant="ghost" className="!py-2 text-sm">Saltar</ButtonLink></div>
      <div key={i} className="rise flex flex-1 flex-col justify-center gap-6">
        <div className="grid h-44 w-44 place-items-center rounded-[2.5rem] bg-coral-50">
          <s.icon className="h-20 w-20 text-coral-600" strokeWidth={1.25} aria-hidden="true" />
        </div>
        <h1 className="text-[2rem] font-extrabold leading-tight tracking-tight">{s.title}</h1>
        <p className="max-w-sm text-lg leading-relaxed text-ink-soft">{s.body}</p>
      </div>
      <div className="space-y-5">
        <div className="flex gap-2" role="group" aria-label={`Paso ${i + 1} de ${SLIDES.length}`}>
          {SLIDES.map((_, n) => <span key={n} className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-coral-600" : "w-2 bg-line"}`} />)}
        </div>
        {last ? (
          <div className="space-y-2">
            <ButtonLink href="/registro" block>Crear cuenta</ButtonLink>
            <ButtonLink href="/login" variant="secondary" block>Ya tengo cuenta</ButtonLink>
          </div>
        ) : <Button block onClick={() => setI(i + 1)}>Siguiente</Button>}
      </div>
    </div>
  );
}
