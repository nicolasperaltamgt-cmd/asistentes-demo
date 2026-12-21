"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";

export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.replace("/onboarding"), 1800);
    return () => clearTimeout(t);
  }, [router]);
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="text-center" style={{ animation: "logo-in 600ms cubic-bezier(0.2,0.8,0.2,1) both" }}>
        <Logo size="lg" />
        <p className="mt-2 font-medium italic text-ink-soft">Buy. Sell. Repeat.</p>
        <Link href="/onboarding" className="mt-10 inline-block text-sm font-semibold text-coral-700 underline underline-offset-4">Continuar</Link>
      </div>
    </div>
  );
}
