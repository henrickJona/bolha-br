import type { MetadataRoute } from "next";
import { siteName, siteDescription } from "./lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteName} · Mapa dos influencers brasileiros`,
    short_name: siteName,
    description: siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#05070a",
    theme_color: "#05070a",
    lang: "pt-BR",
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png" }],
  };
}
