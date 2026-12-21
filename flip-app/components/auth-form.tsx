"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, Input, Notice } from "@/components/ui";
import { Logo } from "@/components/logo";

type Mode = "registro" | "login" | "recuperar";
const COPY: Record<Mode, { title: string; cta: string }> = {
  registro: { title: "Creá tu cuenta", cta: "Entrar a la demo" },
  login: { title: "Iniciá sesión", cta: "Entrar a la demo" },
  recuperar: { title: "Recuperá tu contraseña", cta: "Mostrar confirmación de ejemplo" },
};

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const pass = String(f.get("password") ?? "");
    const err: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) err.email = "Ingresá un email válido.";
    if (mode === "registro" && String(f.get("name") ?? "").trim().length < 2) err.name = "Ingresá tu nombre.";
    if (mode !== "recuperar" && pass.length < 8) err.password = "Usá al menos 8 caracteres.";
    setErrors(err);
    if (Object.keys(err).length) return;
    // Fase 1: no se envía ni guarda nada. La autenticación real llega en la Fase 2.
    if (mode === "recuperar") setSent(true); else router.push("/");
  }

  return (
    <div className="space-y-6 py-8">
      <Logo />
      <h1 className="text-3xl font-extrabold tracking-tight">{COPY[mode].title}</h1>
      <Notice tone="warn" title="Modo demostración">Todavía no existe el sistema de cuentas (Fase 2). Lo que escribas acá no se envía ni se guarda.</Notice>
      {sent ? (
        <Notice tone="ok" title="Así se vería la confirmación">En la versión real te enviaremos un enlace para restablecer la contraseña.</Notice>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          {mode === "registro" && <Field id="name" label="Nombre" error={errors.name}><Input id="name" name="name" autoComplete="name" aria-invalid={!!errors.name} /></Field>}
          <Field id="email" label="Email" error={errors.email}><Input id="email" name="email" type="email" inputMode="email" autoComplete="email" aria-invalid={!!errors.email} /></Field>
          {mode !== "recuperar" && (
            <Field id="password" label="Contraseña" hint={mode === "registro" ? "Mínimo 8 caracteres." : undefined} error={errors.password}>
              <Input id="password" name="password" type="password" autoComplete={mode === "registro" ? "new-password" : "current-password"} aria-invalid={!!errors.password} />
            </Field>
          )}
          <Button type="submit" block>{COPY[mode].cta}</Button>
        </form>
      )}
      <p className="text-center text-sm text-ink-soft">
        {mode === "registro" && <>¿Ya tenés cuenta? <Link className="font-semibold text-coral-700 underline" href="/login">Iniciá sesión</Link></>}
        {mode === "login" && <><Link className="font-semibold text-coral-700 underline" href="/recuperar">Olvidé mi contraseña</Link> · <Link className="font-semibold text-coral-700 underline" href="/registro">Crear cuenta</Link></>}
        {mode === "recuperar" && <Link className="font-semibold text-coral-700 underline" href="/login">Volver a iniciar sesión</Link>}
      </p>
    </div>
  );
}
