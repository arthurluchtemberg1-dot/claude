"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { classesBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { useAcao } from "@/components/ui/useAcao";
import type { PassoTrilha } from "@/lib/dominio";
import { acaoMarcarPasso } from "@/server/acoes/pastoral";
import type { PassoDaTrilha } from "@/server/pastoral";

/** Link que também funciona quando o destino é uma âncora da própria tela. */
function LinkPasso({ href, className, children }: { href: string; className?: string; children: string }) {
  const caminho = usePathname();
  const [rota, ancora] = href.split("#");
  if (rota === caminho && ancora) {
    return (
      <a href={`#${ancora}`} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/** A trilha de quem está começando. Sem `interativa`, só mostra o caminho (para quem ainda não tem conta). */
export function Trilha({ passos, interativa = true }: { passos: PassoDaTrilha[]; interativa?: boolean }) {
  const [mexendo, setMexendo] = useState<PassoTrilha | null>(null);
  const { executar, enviando } = useAcao(acaoMarcarPasso);
  const atual = passos.find((p) => !p.concluido)?.passo;
  const marcar = (passo: PassoTrilha, concluido: boolean) => {
    setMexendo(passo);
    executar({ passo, concluido });
  };
  return (
    <ol className="relative">
      {passos.map((p, i) => {
        const ocupado = enviando && mexendo === p.passo;
        return (
          <li key={p.passo} className="relative flex gap-5 pb-9 last:pb-0 sm:gap-7">
            {i < passos.length - 1 && <span aria-hidden className={cx("absolute bottom-0 left-[1.4375rem] top-14 border-l-2", p.concluido ? "border-marrom" : "border-dashed border-campo/60")} />}
            <span
              aria-hidden
              className={cx(
                "relative flex h-14 w-12 shrink-0 items-center justify-center rounded-t-full rounded-b-lg border-[1.5px] text-lg font-extrabold transition-colors duration-300",
                p.concluido ? "border-marrom bg-marrom text-creme" : p.passo === atual && interativa ? "border-marrom bg-areia text-profundo" : "border-campo bg-creme text-marrom",
              )}
            >
              {p.concluido ? <Check className="size-5 animate-surgir" strokeWidth={3} /> : i + 1}
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <h3 className="text-cartao text-marrom">
                {p.titulo}
                {p.concluido && <span className="sr-only"> (concluído)</span>}
              </h3>
              <p className="mt-1 max-w-[52ch]">{p.concluido ? "Este passo já faz parte da sua história." : p.emAndamento ? EM_ANDAMENTO[p.passo] : p.texto}</p>
              {interativa && (
                <div className="mt-1 flex flex-wrap items-center gap-x-6">
                  {!p.concluido && !p.emAndamento && <LinkPasso href={p.link} className={classesBotao({ variante: "texto", tamanho: "pequeno" })}>{p.chamada}</LinkPasso>}
                  {!p.concluido && (
                    <button type="button" disabled={enviando} onClick={() => marcar(p.passo, true)} aria-label={`Já dei este passo: ${p.titulo}`} className="min-h-11 text-[0.9375rem] font-semibold text-marrom hover:underline">
                      {ocupado ? "Guardando..." : "Já dei este passo"}
                    </button>
                  )}
                  {p.podeDesmarcar && (
                    <button type="button" disabled={enviando} onClick={() => marcar(p.passo, false)} aria-label={`Desmarcar: ${p.titulo}`} className="min-h-11 text-[0.9375rem] font-semibold text-marrom hover:underline">
                      {ocupado ? "Guardando..." : "Desmarcar"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const EM_ANDAMENTO: Record<PassoTrilha, string> = {
  primeiro_culto: "A sua presença está confirmada. A gente se vê no culto.",
  conversa_pastoral: "O seu pedido está com a liderança. Logo alguém fala com você.",
  batismo: "O seu pedido de batismo está com a liderança. Que alegria!",
  ministerio: "A sua inscrição está com a liderança. Logo alguém te procura.",
  servir: "Você já está na escala. Obrigado por cuidar da casa.",
};
