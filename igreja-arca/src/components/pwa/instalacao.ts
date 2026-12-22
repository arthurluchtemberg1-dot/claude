"use client";

import { useSyncExternalStore } from "react";
import { CHAVE, EVENTO } from "./captura";

/** Evento do Chrome/Edge que permite instalar pelo nosso botão. */
export interface PedidoDeInstalacao extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
declare global {
  interface Window {
    __arcaInstalar?: PedidoDeInstalacao | null;
  }
}

export type Aparelho = "iphone" | "android" | "computador";
export interface Instalacao {
  /** O app já está aberto como aplicativo. */
  comoApp: boolean;
  /** Já foi instalado neste navegador (mesmo que agora esteja aberto no site). */
  instalado: boolean;
  /** O navegador deixa instalar com um toque. */
  podeInstalar: boolean;
  aparelho: Aparelho;
  /** Aberto dentro do Instagram, Facebook etc., onde não dá para instalar. */
  dentroDeOutroApp: boolean;
}

const NO_SERVIDOR: Instalacao = { comoApp: false, instalado: false, podeInstalar: false, aparelho: "android", dentroDeOutroApp: false };
let atual: Instalacao = NO_SERVIDOR;

function ler(): Instalacao {
  const ua = navigator.userAgent;
  const comoApp = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  let guardado = false;
  try {
    guardado = localStorage.getItem(CHAVE) === "1";
  } catch {
    // Navegação privada: seguimos sem lembrar.
  }
  // O iPad se apresenta como Mac, mas tem tela de toque.
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const novo: Instalacao = {
    comoApp,
    instalado: comoApp || guardado,
    podeInstalar: !comoApp && !!window.__arcaInstalar,
    aparelho: apple ? "iphone" : /Android/.test(ua) ? "android" : "computador",
    dentroDeOutroApp: /Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger|TikTok|BytedanceWebview/i.test(ua),
  };
  const iguais = (Object.keys(novo) as (keyof Instalacao)[]).every((k) => novo[k] === atual[k]);
  if (atual === NO_SERVIDOR || !iguais) atual = novo;
  return atual;
}

function assinar(aoMudar: () => void) {
  const modo = window.matchMedia("(display-mode: standalone)");
  window.addEventListener(EVENTO, aoMudar);
  modo.addEventListener("change", aoMudar);
  return () => {
    window.removeEventListener(EVENTO, aoMudar);
    modo.removeEventListener("change", aoMudar);
  };
}

/** `null` até o navegador responder (e no servidor). */
export function useInstalacao(): Instalacao | null {
  const lido = useSyncExternalStore(assinar, ler, () => NO_SERVIDOR);
  return lido === NO_SERVIDOR ? null : lido;
}

/** Mostra a janela do navegador. Devolve o que a pessoa escolheu. */
export async function pedirInstalacao(): Promise<"accepted" | "dismissed" | "indisponivel"> {
  const pedido = window.__arcaInstalar;
  if (!pedido) return "indisponivel";
  // Cada evento só serve para um pedido.
  window.__arcaInstalar = null;
  await pedido.prompt();
  const { outcome } = await pedido.userChoice;
  window.dispatchEvent(new Event(EVENTO));
  return outcome;
}
