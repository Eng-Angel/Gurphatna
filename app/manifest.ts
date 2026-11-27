import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "غرفتنا",
    short_name: "غرفتنا",
    description: "غرفة صغيرة فيها حكايتنا… هدية من كوكا للوزة.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#141026",
    theme_color: "#141026",
    lang: "ar",
    dir: "rtl",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
