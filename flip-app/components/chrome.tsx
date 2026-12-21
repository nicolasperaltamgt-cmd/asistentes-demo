"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, House, MessageCircle, Plus, Search, User, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { CHATS } from "@/lib/demo-data";

const unread = CHATS.reduce((n, c) => n + c.unread, 0);

const TABS: { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean }[] = [
  { href: "/", label: "Inicio", icon: House, match: (p) => p === "/" },
  { href: "/explorar", label: "Explorar", icon: Search, match: (p) => p.startsWith("/explorar") },
  { href: "/vender", label: "Vender", icon: Plus, match: (p) => p.startsWith("/vender") },
  { href: "/chats", label: "Chats", icon: MessageCircle, match: (p) => p.startsWith("/chats") },
  { href: "/perfil", label: "Perfil", icon: User, match: (p) => p.startsWith("/perfil") },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[480px] border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="grid grid-cols-5 items-end px-2 pt-1.5">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const on = match(path);
          const sell = href === "/vender";
          return (
            <li key={href} className="flex justify-center">
              <Link href={href} aria-current={on ? "page" : undefined}
                className={`press relative flex min-w-14 flex-col items-center gap-0.5 pb-1.5 text-[11.5px] font-semibold ${on ? "text-coral-700" : "text-ink-soft"} ${sell ? "-mt-5" : "pt-1"}`}>
                {sell ? (
                  <span className="grid h-[54px] w-[54px] place-items-center rounded-full bg-coral-600 text-white shadow-[var(--shadow-float)] ring-4 ring-paper">
                    <Icon className="h-7 w-7" strokeWidth={2.25} aria-hidden="true" />
                  </span>
                ) : (
                  <span className="relative grid h-7 place-items-center">
                    <Icon className="h-6 w-6" strokeWidth={on ? 2.4 : 1.8} aria-hidden="true" />
                    {href === "/chats" && unread > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white">
                        {unread}<span className="sr-only"> mensajes sin leer</span>
                      </span>
                    )}
                  </span>
                )}
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function PageHeader({ title, right, back = true, fallback = "/" }: { title: string; right?: ReactNode; back?: boolean; fallback?: string }) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-20 -mx-5 mb-4 flex min-h-14 items-center gap-2 bg-paper/95 px-3 backdrop-blur">
      {back ? (
        <button type="button" aria-label="Volver" className="press tap grid place-items-center rounded-full hover:bg-sunken"
          onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}>
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </button>
      ) : <span className="w-3" />}
      {title ? <h1 className="flex-1 truncate text-lg font-bold tracking-tight">{title}</h1> : <span className="flex-1" />}
      {right}
    </header>
  );
}
