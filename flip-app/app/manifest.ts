import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FLIP — Buy. Sell. Repeat.",
    short_name: "FLIP",
    description: "Comprá y vendé de segunda mano, fácil y seguro.",
    start_url: "/",
    display: "standalone",
    background_color: "#fffaf6",
    theme_color: "#fffaf6",
    lang: "es-AR",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
