"use client";
import { PageHeader } from "@/components/chrome";
import { Button, Notice } from "@/components/ui";
import { actions } from "@/lib/store";
import { useState } from "react";

export default function Configuracion() {
  const [done, setDone] = useState(false);
  return (
    <>
      <PageHeader title="Configuración" fallback="/perfil" />
      <div className="space-y-6">
        <section>
          <h2 className="mb-1 text-lg font-bold">Datos de la demo</h2>
          <p className="mb-3 text-ink-soft">Favoritos, búsquedas y ofertas se guardan solo en este dispositivo. Podés borrarlos cuando quieras.</p>
          <Button variant="danger" onClick={() => { actions.reset(); setDone(true); }}>Borrar datos locales</Button>
          <p role="status" className="mt-2 text-sm font-semibold text-ok">{done ? "Listo, se borraron los datos locales." : ""}</p>
        </section>
        <Notice tone="violet" title="Acerca de esta versión">FLIP · Fase 1 (identidad visual y navegación). Sin cuentas, sin servidor y sin pagos reales. Las preferencias de notificación, idioma y privacidad llegan con las cuentas (Fase 2).</Notice>
      </div>
    </>
  );
}
