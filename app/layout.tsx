import type { Metadata } from "next";
import "@fontsource/bebas-neue";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/700.css";
import "./globals.css";
import Encabezado from "@/components/Encabezado";
import PiePagina from "@/components/PiePagina";

export const metadata: Metadata = {
  title: { default: "Combat Fight", template: "%s | Combat Fight" },
  description: "Peleadores, campeones, eventos y rankings de Combat Fight.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col">
        <Encabezado />
        <main className="flex-1">{children}</main>
        <PiePagina />
      </body>
    </html>
  );
}
