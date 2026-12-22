"use client";

import { useCallback, useEffect, useRef } from "react";

const PREFIXO = "arca:rascunho:";

function preencher(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, valor: string) {
  const alvo = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement : el instanceof HTMLSelectElement ? HTMLSelectElement : HTMLInputElement;
  // Pelo setter original, para o React perceber a mudança (contador de letras).
  Object.getOwnPropertyDescriptor(alvo.prototype, "value")?.set?.call(el, valor);
  el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
}

/**
 * Guarda os campos de texto enquanto a pessoa escreve, só nesta aba (sessionStorage).
 * Se a sessão cair ou a página recarregar, nada do que foi escrito se perde.
 */
export function useRascunho(chave: string, campos: readonly string[]) {
  const caixa = useRef<HTMLDivElement>(null);
  const completa = PREFIXO + chave;
  const lista = campos.join(",");

  useEffect(() => {
    const form = caixa.current?.querySelector("form");
    if (!form) return;
    const nomes = lista.split(",");
    const achar = (nome: string) => form.elements.namedItem(nome) as HTMLInputElement | null;
    try {
      const salvo = JSON.parse(sessionStorage.getItem(completa) ?? "null") as Record<string, string> | null;
      if (salvo) for (const nome of nomes) if (achar(nome) && typeof salvo[nome] === "string") preencher(achar(nome)!, salvo[nome]);
    } catch {
      // Sem armazenamento (aba privada) ou rascunho estragado: segue sem rascunho.
    }
    const guardar = () => {
      try {
        sessionStorage.setItem(completa, JSON.stringify(Object.fromEntries(nomes.map((n) => [n, achar(n)?.value ?? ""]))));
      } catch {
        // idem
      }
    };
    form.addEventListener("input", guardar);
    return () => form.removeEventListener("input", guardar);
  }, [completa, lista]);

  const esquecer = useCallback(() => {
    try {
      sessionStorage.removeItem(completa);
    } catch {
      // idem
    }
  }, [completa]);
  return { caixa, esquecer };
}
