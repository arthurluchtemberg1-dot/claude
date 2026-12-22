"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { cx } from "@/components/ui/cx";
import { COOKIE_FONTE } from "./preferencias";


const Inicial = createContext(false);
const EVENTO = "arca:fonte";

export function ProvedorFonte({ maior, children }: { maior: boolean; children: ReactNode }) {
  return <Inicial value={maior}>{children}</Inicial>;
}

function assinar(cb: () => void) {
  window.addEventListener(EVENTO, cb);
  return () => window.removeEventListener(EVENTO, cb);
}

function definir(maior: boolean) {
  const seguro = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${COOKIE_FONTE}=${maior ? "maior" : "normal"}; path=/; max-age=31536000; samesite=lax${seguro}`;
  document.documentElement.dataset.fonte = maior ? "maior" : "normal";
  window.dispatchEvent(new Event(EVENTO));
}

export function useFonteMaior(): [boolean, (maior: boolean) => void] {
  const inicial = useContext(Inicial);
  const maior = useSyncExternalStore(
    assinar,
    () => document.documentElement.dataset.fonte === "maior",
    () => inicial,
  );
  return [maior, definir];
}

/** Chave "Letras maiores". A escolha fica guardada no aparelho por um ano. */
export function ControleFonte({ className }: { className?: string }) {
  const [maior, mudar] = useFonteMaior();
  return (
    <button type="button" role="switch" aria-checked={maior} onClick={() => mudar(!maior)} className={cx("flex min-h-12 w-full items-center gap-3.5 rounded-campo px-3 text-left font-semibold transition-colors hover:bg-areia/25", className)}>
      <span aria-hidden className="flex w-6 shrink-0 items-baseline justify-center font-bold tracking-[-0.06em]">
        <span className="text-sm">A</span>
        <span className="text-xl leading-none">A</span>
      </span>
      <span className="flex-1">Letras maiores</span>
      <span aria-hidden className={cx("flex h-7 w-12 shrink-0 items-center rounded-full border-[1.5px] px-0.5 transition-colors", maior ? "border-dourado bg-dourado" : "border-current")}>
        <span className={cx("size-5 rounded-full transition-transform duration-200", maior ? "translate-x-5 bg-creme" : "bg-current")} />
      </span>
    </button>
  );
}
