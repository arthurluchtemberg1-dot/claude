"use client";

import { useRouter } from "next/navigation";
import { useAcao } from "@/components/ui/useAcao";
import { acaoSair } from "@/server/acoes/conta";

/** Apaga tudo o que o service worker guardou neste aparelho. */
export async function limparCaches() {
  try {
    navigator.serviceWorker?.controller?.postMessage({ tipo: "LIMPAR_CACHES" });
    if ("caches" in window) await Promise.all((await caches.keys()).map((c) => caches.delete(c)));
  } catch {
    // Sem permissão para mexer no cache: nada a limpar.
  }
}

export function useSair() {
  const router = useRouter();
  const { executar, enviando } = useAcao(() => acaoSair(), {
    aoSucesso: () => {
      void limparCaches();
      router.replace("/");
    },
  });
  return { sair: () => executar(undefined), saindo: enviando };
}
