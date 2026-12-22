import { Andamento } from "@/components/servir/Andamento";
import { formatarDia } from "@/lib/tempo";
import type { Solicitacao } from "@/server/pastoral";

const ONDE = { novo: 0, em_conversa: 1, concluido: 2 } as const;
const TEXTO = {
  novo: "O seu pedido chegou e está com a liderança. Alguém vai falar com você pelo telefone que você deixou.",
  em_conversa: "A liderança já está cuidando do seu pedido e vai falar com você.",
  concluido: "Este pedido foi concluído. A porta continua aberta sempre que você precisar.",
} as const;

export function StatusSolicitacao({ s }: { s: Solicitacao }) {
  return (
    <div>
      <p className="text-[0.9375rem] text-suave">Enviado em {formatarDia(s.criadoEm)}</p>
      <Andamento etapas={["Recebido", "Em conversa", "Concluído"]} atual={ONDE[s.status]} rotulo="Andamento do seu pedido" className="mt-4 max-w-md" />
      <p className="mt-4 max-w-[52ch]">{TEXTO[s.status]}</p>
      {(s.mensagem || s.melhorHorario) && (
        <p className="mt-4 max-w-[52ch] whitespace-pre-line border-l-[3px] border-dourado pl-4">
          {s.mensagem && <span className="block">{s.mensagem}</span>}
          {s.melhorHorario && <span className="block text-suave">Melhor horário para falar: {s.melhorHorario}</span>}
        </p>
      )}
    </div>
  );
}
