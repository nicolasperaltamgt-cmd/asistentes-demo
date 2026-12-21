import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(" ");

/* ---------- Button ---------- */
type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
const variants: Record<Variant, string> = {
  primary: "bg-coral-600 text-white hover:bg-coral-700 disabled:bg-sunken disabled:text-ink-soft",
  secondary: "bg-violet-50 text-ink hover:bg-violet-100",
  outline: "border-2 border-coral-600 text-coral-700 hover:bg-coral-50",
  ghost: "text-ink hover:bg-sunken",
  danger: "bg-danger-soft text-danger hover:bg-[#fbd5d1]",
};
const base = "press tap inline-flex items-center justify-center gap-2 rounded-full px-6 text-base font-semibold disabled:cursor-not-allowed";

export function Button({ variant = "primary", block, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; block?: boolean }) {
  return <button type="button" {...p} className={cx(base, "py-3.5", variants[variant], block && "w-full", className)} />;
}
export function ButtonLink({ variant = "primary", block, className, ...p }: ComponentProps<typeof Link> & { variant?: Variant; block?: boolean }) {
  return <Link {...p} className={cx(base, "py-3.5", variants[variant], block && "w-full", className)} />;
}

/* ---------- Chips y etiquetas ---------- */
export function Chip({ on, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean }) {
  return (
    <button type="button" aria-pressed={on} {...p}
      className={cx("press tap shrink-0 rounded-full px-4 text-sm font-semibold", on ? "bg-ink text-white" : "bg-sunken text-ink hover:bg-line", className)} />
  );
}
export function Badge({ tone = "violet", children }: { tone?: "violet" | "coral" | "ok" | "warn" | "danger" | "neutral"; children: ReactNode }) {
  const t = {
    violet: "bg-violet-50 text-violet-600", coral: "bg-coral-50 text-coral-700", ok: "bg-ok-soft text-ok",
    warn: "bg-warn-soft text-warn", danger: "bg-danger-soft text-danger", neutral: "bg-sunken text-ink-soft",
  }[tone];
  return <span className={cx("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold", t)}>{children}</span>;
}
/** Marca visible de contenido ficticio. */
export function DemoTag({ label = "Datos de demostración" }: { label?: string }) {
  return <Badge tone="warn">{label}</Badge>;
}

/* ---------- Formularios ---------- */
export function Field({ label, hint, error, children, id }: { label: string; hint?: string; error?: string; children: ReactNode; id: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      {children}
      {hint && !error && <p className="text-sm text-ink-soft">{hint}</p>}
      {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
    </div>
  );
}
export const inputCls = "tap w-full rounded-[var(--radius-ctl)] border border-line bg-surface px-4 py-3 text-base placeholder:text-ink-soft/70 focus:border-violet-600";
export function Input(p: ComponentProps<"input">) { return <input {...p} className={cx(inputCls, p.className)} />; }
export function Select(p: ComponentProps<"select">) { return <select {...p} className={cx(inputCls, "appearance-none bg-[length:16px] pr-10", p.className)} />; }
export function Textarea(p: ComponentProps<"textarea">) { return <textarea {...p} className={cx(inputCls, "min-h-28 resize-none", p.className)} />; }

/* ---------- Estructura ---------- */
export function Section({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("space-y-3", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Row({ children, href, className }: { children: ReactNode; href?: string; className?: string }) {
  const cls = cx("tap flex w-full items-center gap-3 border-b border-line py-3.5 text-left last:border-0", className);
  return href ? <Link href={href} className={cls}>{children}</Link> : <div className={cls}>{children}</div>;
}
export function Notice({ tone = "violet", title, children }: { tone?: "violet" | "warn" | "ok" | "danger"; title?: string; children: ReactNode }) {
  const t = { violet: "bg-violet-50", warn: "bg-warn-soft", ok: "bg-ok-soft", danger: "bg-danger-soft" }[tone];
  return (
    <div className={cx("rounded-[var(--radius-card)] p-4 text-sm leading-relaxed", t)}>
      {title && <p className="mb-0.5 font-bold">{title}</p>}
      {children}
    </div>
  );
}
export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="space-y-3 py-14 text-center">
      <p className="text-lg font-bold">{title}</p>
      {children && <p className="mx-auto max-w-xs text-ink-soft">{children}</p>}
      {action}
    </div>
  );
}
export function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold" aria-label={`${value.toString().replace(".", ",")} de 5 estrellas`}>
      <svg viewBox="0 0 20 20" className="h-4 w-4 text-[#e8a100]" aria-hidden="true"><path fill="currentColor" d="m10 1.5 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L1.2 7.9l6.1-.8L10 1.5Z" /></svg>
      {value.toFixed(1).replace(".", ",")}
    </span>
  );
}
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.38 }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-600">{initials}</span>
  );
}
export function Timeline({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <ol className="space-y-0">
      {steps.map((s, i) => {
        const done = i < current, now = i === current;
        return (
          <li key={s} className="relative flex gap-3 pb-5 last:pb-0" aria-current={now ? "step" : undefined}>
            {i < steps.length - 1 && <span className={cx("absolute left-[9px] top-5 h-full w-0.5", done ? "bg-violet-600" : "bg-line")} />}
            <span className={cx("relative z-10 mt-0.5 h-5 w-5 shrink-0 rounded-full border-2", done ? "border-violet-600 bg-violet-600" : now ? "border-violet-600 bg-white ring-4 ring-violet-100" : "border-line bg-white")} />
            <span className={cx("text-[15px]", (done || now) ? "font-semibold" : "text-ink-soft")}>
              {s}
              <span className="sr-only">{done ? " (completado)" : now ? " (paso actual)" : " (pendiente)"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
