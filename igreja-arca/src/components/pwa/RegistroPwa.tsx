"use client";

import { CloudOff, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useFonteMaior } from "@/components/shell/Fonte";
import { COOKIE_FONTE } from "@/components/shell/preferencias";
import { Botao } from "@/components/ui/Botao";
import { CHAVE_VISITADAS } from "./captura";
import { telaPublica } from "./rotas";

const assinarRede = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};
export function useOnline(): boolean {
  return useSyncExternalStore(assinarRede, () => navigator.onLine, () => true);
}

const avisar = (m: { caminho: string; arquivos?: string[] }) => {
  const ativo = navigator.serviceWorker.controller;
  if (ativo) ativo.postMessage({ tipo: "VISITOU", ...m });
  else navigator.serviceWorker.ready.then((r) => r.active?.postMessage({ tipo: "VISITOU", ...m })).catch(() => undefined);
};

/**
 * Guarda a tela de agora e as que ficaram esperando na aba: na primeira visita o service worker ainda está se
 * instalando, e SCRIPT_CAPTURA anota cada caminho antes mesmo de a tela ficar pronta.
 */
function anotarVisita(caminho: string) {
  navigator.serviceWorker.ready
    .then((r) => {
      let fila: unknown = null;
      try {
        fila = JSON.parse(sessionStorage.getItem(CHAVE_VISITADAS) ?? "[]");
        sessionStorage.removeItem(CHAVE_VISITADAS);
      } catch {
        // Sem armazenamento, vale ao menos a tela de agora.
      }
      for (const c of new Set([...(Array.isArray(fila) ? fila.map(String).filter(telaPublica) : []), caminho])) r.active?.postMessage({ tipo: "VISITOU", caminho: c });
    })
    .catch(() => undefined);
}

const arquivosDaTela = () => [
  ...new Set(
    performance
      .getEntriesByType("resource")
      .map((x) => new URL(x.name))
      .filter((u) => u.origin === window.location.origin && /^\/(_next\/static|img|icons)\//.test(u.pathname))
      .map((u) => u.pathname),
  ),
];

/** Registra o service worker, avisa sobre versão nova e mostra quando a internet cai. */
export function RegistroPwa() {
  const caminho = usePathname();
  const online = useOnline();
  const [, mudarFonte] = useFonteMaior();
  const [nova, setNova] = useState<ServiceWorker | null>(null);
  const [atualizando, setAtualizando] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let registro: ServiceWorkerRegistration | undefined;
    const olhar = (sw: ServiceWorker | null) => {
      if (!sw) return;
      const ver = () => {
        // Sem controlador é a primeira instalação: não há o que atualizar.
        if (sw.state === "installed" && navigator.serviceWorker.controller) setNova(sw);
      };
      ver();
      sw.addEventListener("statechange", ver);
    };
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((r) => {
        registro = r;
        olhar(r.waiting);
        r.addEventListener("updatefound", () => olhar(r.installing));
      })
      .catch(() => undefined); // Sem service worker o app continua funcionando, só não abre sem internet.
    const aoVoltar = () => {
      if (document.visibilityState === "visible") registro?.update().catch(() => undefined);
    };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => document.removeEventListener("visibilitychange", aoVoltar);
  }, []);

  // Cada tela pública visitada é guardada (em cópia de visitante) na hora, mesmo que a pessoa só passe por ela.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator) || !telaPublica(caminho) || !navigator.onLine) return;
    anotarVisita(caminho);
    // As fotos vão depois, quando já carregaram, ou na saída.
    let enviado = false;
    const arquivos = () => {
      if (enviado) return;
      enviado = true;
      avisar({ caminho, arquivos: arquivosDaTela() });
    };
    const t = window.setTimeout(arquivos, 1500);
    window.addEventListener("pagehide", arquivos);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("pagehide", arquivos);
      arquivos();
    };
  }, [caminho]);

  // A cópia guardada é de visitante: as "Letras maiores" voltam pela preferência do aparelho.
  useEffect(() => {
    if (document.cookie.includes(`${COOKIE_FONTE}=maior`) && document.documentElement.dataset.fonte !== "maior") mudarFonte(true);
  }, [mudarFonte]);

  // Link direto para um trecho (/cultos#quinta): o conteúdo chega aos poucos, então a gente espera ele aparecer.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    let tentativas = 0;
    const t = window.setInterval(() => {
      const alvo = document.getElementById(id);
      const jaRolou = window.scrollY > 10;
      if (alvo && !jaRolou) alvo.scrollIntoView();
      if (alvo || jaRolou || ++tentativas > 30) window.clearInterval(t);
    }, 100);
    return () => window.clearInterval(t);
  }, []);

  function atualizar() {
    if (!nova) return;
    setAtualizando(true);
    navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
    nova.postMessage({ tipo: "ATIVAR" });
  }

  if (online && !nova) return null;
  return (
    <div role="status" className="tom-escuro fixed bottom-[calc(var(--altura-barra)+env(safe-area-inset-bottom,0px)+0.625rem)] left-1/2 z-30 flex w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 animate-clarear items-center gap-3 rounded-full border border-dourado/45 bg-profundo py-1.5 pl-4 pr-1.5 text-[0.9375rem] font-medium leading-snug shadow-alta lg:bottom-6">
      {!online ? (
        <>
          <CloudOff aria-hidden className="size-5 shrink-0 text-dourado" strokeWidth={1.8} />
          <span className="py-1.5 pr-3">Sem internet. Você está vendo o que ficou guardado.</span>
        </>
      ) : (
        <>
          <Sparkles aria-hidden className="size-5 shrink-0 text-dourado" strokeWidth={1.8} />
          <span>O app tem novidades.</span>
          <Botao variante="claro" tamanho="pequeno" carregando={atualizando} onClick={atualizar}>
            Atualizar
          </Botao>
        </>
      )}
    </div>
  );
}
