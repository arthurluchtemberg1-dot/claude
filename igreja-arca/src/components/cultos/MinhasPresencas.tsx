import { linkConta } from "@/components/conta/motivos";
import { LinkBotao } from "@/components/ui/Botao";
import { Secao } from "@/components/ui/Texto";
import { analisarData, diaSemanaDaData, formatarHora, MESES, nomeDiaSemana } from "@/lib/tempo";
import type { Culto, Presenca } from "@/server/cultos";
import { BotaoPresenca } from "./BotaoPresenca";
import { descreverGrupo, paraTela } from "./tipos";

function Folhinha({ data }: { data: string }) {
  const d = analisarData(data);
  if (!d) return null;
  return (
    <span aria-hidden className="flex w-18 shrink-0 flex-col items-center rounded-[2.25rem_2.25rem_0.75rem_0.75rem] bg-bege pb-2.5 pt-5 text-marrom">
      <span className="text-[1.75rem] font-extrabold leading-none tracking-[-0.05em] tabular-nums">{d.dia}</span>
      <span className="text-[0.9375rem] font-semibold leading-tight">{MESES[d.mes - 1]?.slice(0, 3)}</span>
    </span>
  );
}

function descricaoPassada(p: Presenca): string {
  return p.acompanhantes === 0 ? "Você" : descreverGrupo(p);
}

/** O que vem aí e o que já foi vivido. Visitante recebe um convite. */
export function MinhasPresencas({ presencas, cultos, agora }: { presencas: { proximas: Presenca[]; anteriores: Presenca[] } | null; cultos: Culto[]; agora: Date }) {
  if (!presencas) {
    return (
      <Secao id="minhas-presencas" titulo="Sua história com a casa começa em um culto" texto="Com a sua conta, você guarda o lugar com um toque, recebe um lembrete e vê aqui todos os cultos que já viveu com a gente." acao={<LinkBotao href={linkConta("/cadastro", "/cultos", "presenca")}>Criar minha conta</LinkBotao>}>
        {null}
      </Secao>
    );
  }
  const { proximas, anteriores } = presencas;
  return (
    <Secao id="minhas-presencas" titulo="Seus cultos com a gente">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h3 className="text-secao text-marrom">Você confirmou</h3>
          {proximas.length === 0 ? (
            <p className="mt-3 max-w-[44ch] text-suave">Ainda não tem nada marcado por aqui. Escolha um dos cultos acima e a gente já começa a preparar o seu lugar.</p>
          ) : (
            <ul className="mt-5 space-y-3">
              {proximas.map((p) => {
                const culto = cultos.find((c) => c.id === p.cultoId);
                return (
                  <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-cartao bg-branco p-4 shadow-suave">
                    <Folhinha data={p.data} />
                    <div className="min-w-40 flex-1">
                      <p className="text-cartao text-marrom">{p.cultoNome}</p>
                      <p className="text-suave">
                        {nomeDiaSemana(diaSemanaDaData(p.data))}
                        {culto && `, às ${formatarHora(culto.hora)}`}
                      </p>
                      <p className="text-[0.9375rem]">{descreverGrupo(p)}</p>
                    </div>
                    {culto && <BotaoPresenca culto={paraTela(culto)} presencas={[p]} agora={agora} data={p.data} variante="suave" tamanho="medio" className="max-sm:w-full" />}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div>
          <h3 className="text-secao text-marrom">Você já viveu</h3>
          {anteriores.length === 0 ? (
            <p className="mt-3 max-w-[44ch] text-suave">Depois do seu primeiro culto confirmado, a sua história com a casa começa a aparecer aqui.</p>
          ) : (
            <ol className="mt-5 max-h-[34rem] overflow-y-auto border-l-[1.5px] border-areia pl-6" tabIndex={0} aria-label="Cultos anteriores">
              {anteriores.map((p) => {
                const d = analisarData(p.data);
                return (
                  <li key={p.id} className="relative pb-6 last:pb-1">
                    <span aria-hidden className="absolute -left-[1.94rem] top-1.5 size-3 rounded-t-full bg-dourado" />
                    <p className="font-semibold">{p.cultoNome}</p>
                    <p className="text-[0.9375rem] text-suave">
                      {d && `${d.dia} de ${MESES[d.mes - 1]} de ${d.ano}`}. {descricaoPassada(p)}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </Secao>
  );
}
