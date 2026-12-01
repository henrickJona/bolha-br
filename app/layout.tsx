import type { Metadata, Viewport } from "next";
import { Sora } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { siteUrl, siteName, siteDescription } from "./lib/site";

const sora = Sora({
  subsets: ["latin"],
  weight: ["400", "600", "800"],
  variable: "--font-sora",
  display: "swap",
});

const title = `${siteName} · Mapa dos influencers brasileiros`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: `%s · ${siteName}`,
  },
  description: siteDescription,
  keywords: ["influencers brasileiros", "bolhas", "redes sociais", "TikTok", "Instagram", "YouTube", "Twitch", "nichos", "Bolha BR"],
  applicationName: siteName,
  category: "entertainment",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName,
    title,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport: Viewport = {
  themeColor: "#05070a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={sora.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
