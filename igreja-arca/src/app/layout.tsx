import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { PularConteudo } from "@/components/shell/PularConteudo";
import { Provedores } from "@/components/shell/Provedores";
import { COOKIE_FONTE } from "@/components/shell/preferencias";
import aberturas from "@/components/pwa/aberturas.json";
import { SCRIPT_CAPTURA } from "@/components/pwa/captura";
import { RegistroPwa } from "@/components/pwa/RegistroPwa";
import { imagemCompartilhamento } from "@/lib/fotos";
import { urlBase } from "@/server/sessao";
import "./globals.css";

const TITULO = "Igreja Arca: um lugar para pertencer";
const DESCRICAO = "Arca é casa, Arca é família, um lugar para pertencer. Veja os horários dos cultos, confirme presença, peça oração e dê o seu próximo passo.";
const imagem = { url: imagemCompartilhamento.src, width: imagemCompartilhamento.largura, height: imagemCompartilhamento.altura, alt: imagemCompartilhamento.alt };

/** Dinâmico para que a imagem de compartilhamento tenha o endereço certo em qualquer publicação. */
export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(await urlBase()),
    title: { default: TITULO, template: "%s | Igreja Arca" },
    description: DESCRICAO,
    applicationName: "Igreja Arca",
    manifest: "/manifest.json",
    openGraph: { type: "website", locale: "pt_BR", siteName: "Igreja Arca", images: [imagem] },
    twitter: { card: "summary_large_image", images: [imagem] },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
        { url: "/icons/favicon.svg", type: "image/svg+xml" },
        { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
    },
    appleWebApp: {
      capable: true,
      title: "Arca",
      statusBarStyle: "black",
      startupImage: aberturas.map(([l = 0, a = 0, d = 0]) => ({
        url: `/icons/abertura/${l * d}x${a * d}.png`,
        media: `(device-width: ${l}px) and (device-height: ${a}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)`,
      })),
    },
    // O iOS só mostra a tela de abertura com o nome antigo desta etiqueta.
    other: { "apple-mobile-web-app-capable": "yes" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#4A3222",
};

export default async function LayoutRaiz({ children }: { children: ReactNode }) {
  const fonteMaior = (await cookies()).get(COOKIE_FONTE)?.value === "maior";
  return (
    <html lang="pt-BR" data-fonte={fonteMaior ? "maior" : "normal"}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_CAPTURA }} />
        {/* Sem JavaScript o React não troca o "carregando" pela tela que já chegou no mesmo HTML: o CSS troca. */}
        <noscript>
          <style>{`@layer base{div[hidden][id^="S:"]{display:block!important}}[data-esqueleto]{display:none!important}body{display:flex;flex-direction:column}main,footer,body>*{flex-shrink:0}.conteudo{min-height:0!important}div[id^="S:"]{order:1}footer{order:2}.topo{position:absolute!important}body:has(div[id^="S:"] [data-topo="escuro"]) .conteudo{padding-top:0!important}`}</style>
        </noscript>
        <PularConteudo />
        <Provedores fonteMaior={fonteMaior}>
          {children}
          <RegistroPwa />
        </Provedores>
      </body>
    </html>
  );
}
