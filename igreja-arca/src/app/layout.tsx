import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { PularConteudo } from "@/components/shell/PularConteudo";
import { Provedores } from "@/components/shell/Provedores";
import { COOKIE_FONTE } from "@/components/shell/preferencias";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Igreja Arca: um lugar para pertencer", template: "%s | Igreja Arca" },
  description: "Arca é casa, Arca é família, um lugar para pertencer. Veja os horários dos cultos, confirme presença, peça oração e dê o seu próximo passo.",
  applicationName: "Igreja Arca",
  icons: {
    icon: [
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2B1D12",
};

export default async function LayoutRaiz({ children }: { children: ReactNode }) {
  const fonteMaior = (await cookies()).get(COOKIE_FONTE)?.value === "maior";
  return (
    <html lang="pt-BR" data-fonte={fonteMaior ? "maior" : "normal"}>
      <body>
        <PularConteudo />
        <Provedores fonteMaior={fonteMaior}>{children}</Provedores>
      </body>
    </html>
  );
}
