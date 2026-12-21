import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "FLIP — Buy. Sell. Repeat.", template: "%s · FLIP" },
  description: "Comprá y vendé de segunda mano, fácil y seguro. Marketplace para Latinoamérica.",
  applicationName: "FLIP",
  appleWebApp: { capable: true, title: "FLIP", statusBarStyle: "default" },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  robots: { index: false, follow: false }, // Fase 1: demo privada
};
export const viewport: Viewport = { themeColor: "#fffaf6", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body className="bg-sunken">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Saltar al contenido</a>
        {children}
      </body>
    </html>
  );
}
