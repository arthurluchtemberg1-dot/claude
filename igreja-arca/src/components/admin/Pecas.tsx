import { Download, MessageCircle, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { classesBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { linkWhatsapp } from "./whatsapp";

/** Margens e largura das telas do painel. */
export function Area({ children, className, estreita }: { children: ReactNode; className?: string; estreita?: boolean }) {
  return <div className={cx("mx-auto w-full max-w-[76rem] px-[clamp(1.125rem,4.5vw,3rem)]", className)}>{estreita ? <div className="max-w-[50rem]">{children}</div> : children}</div>;
}

export function CabecalhoAdmin({ titulo, texto, acao }: { titulo: ReactNode; texto?: ReactNode; acao?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-7 pt-8 lg:pb-9 lg:pt-14">
      <div className="max-w-2xl">
        <h1 className="text-titulo text-marrom">{titulo}</h1>
        {texto && <p className="mt-3 max-w-[56ch] text-guia text-suave">{texto}</p>}
      </div>
      {acao && <div className="flex flex-wrap gap-2.5 max-sm:w-full max-sm:*:flex-auto">{acao}</div>}
    </header>
  );
}

/** Lista para abrir no Excel ou no Planilhas. */
export function LinkCsv({ href, children = "Baixar lista", className }: { href: string; children?: ReactNode; className?: string }) {
  return (
    <a href={href} download className={cx(classesBotao({ variante: "contorno", tamanho: "pequeno" }), className)} title="Arquivo CSV, abre no Excel e no Google Planilhas">
      <Download aria-hidden className="size-5 shrink-0" strokeWidth={1.9} />
      <span>{children}</span>
    </a>
  );
}

/** Conversa no WhatsApp já com a primeira frase escrita. Sem telefone, diz isso. */
export function BotaoWhatsapp({ telefone, nome, mensagem, children = "Chamar no WhatsApp", variante = "suave", className }: { telefone: string; nome: string; mensagem?: string; children?: ReactNode; variante?: "suave" | "contorno" | "primario"; className?: string }) {
  const href = linkWhatsapp(telefone, mensagem);
  if (!href) return <span className={cx("inline-flex min-h-11 items-center text-[0.9375rem] text-suave", className)}>Sem telefone no cadastro</span>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cx(classesBotao({ variante, tamanho: "pequeno" }), className)}>
      <MessageCircle aria-hidden className="size-5 shrink-0" strokeWidth={1.9} />
      <span>
        {children}
        <span className="sr-only"> com {nome} (abre em outra janela)</span>
      </span>
    </a>
  );
}

export function Telefone({ numero, className }: { numero: string; className?: string }) {
  if (!numero) return <span className={cx("text-suave", className)}>Sem telefone</span>;
  return (
    <a href={`tel:${numero.replace(/[^\d+]/g, "")}`} className={cx("inline-flex min-h-11 items-center gap-2 whitespace-nowrap tabular-nums underline decoration-areia decoration-2 underline-offset-4 hover:decoration-current", className)}>
      <Phone aria-hidden className="size-4 shrink-0 text-marrom" strokeWidth={1.9} />
      {numero}
    </a>
  );
}

/** Rótulo e valor em linha, para fichas. */
export function Ficha({ itens }: { itens: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-linha">
      {itens.map(([k, v]) => (
        <div key={k} className="grid gap-x-6 py-2.5 sm:grid-cols-[11rem_1fr]">
          <dt className="text-[0.9375rem] text-suave">{k}</dt>
          <dd className="font-medium [overflow-wrap:anywhere]">{v || <span className="font-normal text-suave">Não informado</span>}</dd>
        </div>
      ))}
    </dl>
  );
}
