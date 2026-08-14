import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://marches-public.vercel.app"),
  title: {
    default: "Probitech — Pilotage des marchés publics & Due Diligence",
    template: "%s · Probitech",
  },
  description:
    "Probitech pilote le cycle de vie complet des marchés publics — plan de passation, exécution des contrats, due diligence des tiers et alertes — pour les autorités contractantes.",
  applicationName: "Probitech",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Probitech",
    title: "Probitech — Pilotage des marchés publics & Due Diligence",
    description:
      "Plan de passation, exécution des contrats, due diligence des tiers et alertes, sur une seule plateforme.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f6fa" },
    { media: "(prefers-color-scheme: dark)", color: "#070b17" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={inter.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
