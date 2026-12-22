import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "./cx";

export type TomSelo = "neutro" | "espera" | "andamento" | "feito" | "alerta" | "claro";

const TONS: Record<TomSelo, string> = {
  neutro: "bg-bege text-profundo",
  espera: "border-[1.5px] border-dashed border-campo bg-creme text-marrom",
  andamento: "bg-areia text-profundo",
  feito: "bg-marrom text-creme",
  alerta: "border-[1.5px] border-alerta bg-branco text-alerta",
  claro: "bg-creme/95 text-profundo",
};

/** Selo de status ou categoria. O texto diz tudo; a cor só ajuda. */
export function Selo({ tom = "neutro", icone: Icone, children, className }: { tom?: TomSelo; icone?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex min-h-7 w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[0.8125rem] font-semibold leading-tight", TONS[tom], className)}>
      {Icone && <Icone aria-hidden className="size-3.5 shrink-0" strokeWidth={2.2} />}
      {children}
    </span>
  );
}

/** Tom sugerido para cada status do domínio (src/lib/dominio.ts). */
export const TOM_STATUS: Record<string, TomSelo> = {
  pendente: "espera",
  aprovado: "feito",
  recusado: "neutro",
  recebida: "espera",
  em_conversa: "andamento",
  aprovada: "feito",
  nao_agora: "neutro",
  confirmada: "feito",
  recusada: "neutro",
  cancelada: "neutro",
  novo: "espera",
  concluido: "feito",
  ativo: "andamento",
  respondido: "feito",
  arquivado: "neutro",
};

/** Marca discreta e honesta para o que veio do seed de demonstração (`exemplo = true`). */
export function SeloExemplo({ className }: { className?: string }) {
  return (
    <span className={cx("inline-flex w-fit items-center text-[0.8125rem] leading-tight text-suave underline decoration-dotted decoration-1 underline-offset-4", className)} title="Este conteúdo é um exemplo e pode ser removido pela liderança no painel.">
      Conteúdo de exemplo
    </span>
  );
}
