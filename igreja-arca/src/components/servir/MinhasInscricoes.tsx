"use client";

import Link from "next/link";
import { classesBotao } from "@/components/ui/Botao";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { cx } from "@/components/ui/cx";
import { useAcao } from "@/components/ui/useAcao";
import { formatarDia } from "@/lib/tempo";
import { acaoCancelarCandidatura } from "@/server/acoes/servir";
import type { Candidatura } from "@/server/servir";
import { Andamento } from "./Andamento";

export const ETAPAS_INSCRICAO = ["Recebida", "Em conversa", "Aprovada"] as const;
const ONDE_ESTA = { recebida: 0, em_conversa: 1, aprovada: 2 } as const;
const EXPLICA = {
  recebida: "A sua inscrição chegou. Alguém da liderança vai ler com calma e te procurar.",
  em_conversa: "A liderança já leu o que você escreveu e vai falar com você pelo telefone que deixou.",
  aprovada: "Você faz parte desta equipe. As suas escalas aparecem aqui no app.",
} as const;

export function Inscricao({ c, semTitulo }: { c: Candidatura; semTitulo?: boolean }) {
  const confirmar = useConfirmar();
  const { executar, enviando } = useAcao(acaoCancelarCandidatura);
  const aberta = c.status === "recebida" || c.status === "em_conversa";
  return (
    <div>
      {!semTitulo && (
        <h3 className="text-cartao">
          <Link href={`/servir/${c.ministerioId}`} className="underline decoration-dourado decoration-2 underline-offset-4 hover:decoration-current">
            {c.ministerioNome}
          </Link>
        </h3>
      )}
      <p className="mt-1 text-[0.9375rem] text-suave">
        Enviada em {formatarDia(c.criadoEm)}. Disponível: {c.disponibilidadeTexto}.
      </p>
      {c.status === "nao_agora" ? (
        <p className="mt-3 max-w-[56ch]">Neste momento não vamos seguir por este caminho. Isso não diz nada sobre o seu valor: tem lugar pra você na casa, e a gente quer te ajudar a encontrar.</p>
      ) : (
        <>
          <Andamento etapas={ETAPAS_INSCRICAO} atual={ONDE_ESTA[c.status]} rotulo={`Andamento da inscrição em ${c.ministerioNome}`} className="mt-5 max-w-md" />
          <p className="mt-4 max-w-[56ch]">{EXPLICA[c.status]}</p>
        </>
      )}
      {c.recadoLideranca && (
        <blockquote className="mt-4 border-l-[3px] border-dourado pl-4">
          <span className="block text-[0.9375rem] font-semibold">Recado da liderança</span>
          <span className="whitespace-pre-line">{c.recadoLideranca}</span>
        </blockquote>
      )}
      {aberta && (
        <button
          type="button"
          disabled={enviando}
          className={cx(classesBotao({ variante: "texto", tamanho: "pequeno" }), "mt-2")}
          onClick={async () => {
            if (await confirmar({ titulo: "Cancelar esta inscrição?", texto: `A liderança deixa de ver o seu pedido para ${c.ministerioNome}. Você pode se inscrever de novo quando quiser.`, confirmar: "Cancelar inscrição", cancelar: "Manter", perigo: true })) executar({ id: c.id });
          }}
        >
          {enviando ? "Cancelando..." : "Cancelar inscrição"}
        </button>
      )}
    </div>
  );
}

export function MinhasInscricoes({ candidaturas }: { candidaturas: Candidatura[] }) {
  return (
    <ul className="space-y-9">
      {candidaturas.map((c) => (
        <li key={c.id}>
          <Inscricao c={c} />
        </li>
      ))}
    </ul>
  );
}
