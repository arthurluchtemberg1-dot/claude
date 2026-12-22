import { CalendarCheck, UsersRound } from "lucide-react";
import type { Busca } from "@/components/admin/dados";
import { Area, BotaoWhatsapp, CabecalhoAdmin, LinkCsv, Telefone } from "@/components/admin/Pecas";
import { TiraDeCultos, TrocarSemana } from "@/components/admin/TiraDeCultos";
import { plural } from "@/components/admin/whatsapp";
import { Avatar } from "@/components/ui/Avatar";
import { LinkBotao } from "@/components/ui/Botao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { primeiroNome } from "@/lib/dominio";
import { analisarData, dataSP, formatarDataLonga, formatarHora, ocorrenciaNaData } from "@/lib/tempo";
import { listarPresencasDoCulto, obterCulto, resumoProximasPresencas } from "@/server/cultos";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Presenças nos cultos" };

export default async function Presencas({ searchParams }: { searchParams: Busca }) {
  const eu = await exigirPapelNaPagina("admin", "/admin/presencas");
  const b = await searchParams;
  const agora = new Date();
  const proximos = await resumoProximasPresencas(eu, 2, agora);
  const pedidoCulto = typeof b.culto === "string" ? await obterCulto(b.culto) : null;
  const pedidaData = typeof b.data === "string" && analisarData(b.data) ? b.data : null;
  const primeiro = pedidoCulto ? proximos.find((p) => p.culto.id === pedidoCulto.id) : proximos[0];
  const cultoId = pedidoCulto?.id ?? primeiro?.culto.id;
  const data = (pedidoCulto && pedidaData) || primeiro?.ocorrencia.data;

  if (!cultoId || !data) {
    return (
      <Area>
        <CabecalhoAdmin titulo="Quem vem" />
        <EstadoVazio icone={CalendarCheck} titulo="Nenhum culto está ativo" texto="Ative os cultos e confira os horários para a família poder confirmar presença." acao={<LinkBotao href="/admin/configuracoes#cultos">Ver os horários</LinkBotao>} />
      </Area>
    );
  }
  const l = await listarPresencasDoCulto(eu, cultoId, data);
  const acompanhantes = l.totalEsperado - l.confirmados.length;
  const passou = data < dataSP(agora);
  // Se o dia do culto mudou, uma data antiga pode ter tido outro horário: não afirmamos a hora.
  const mesmoDia = !!ocorrenciaNaData(l.culto, data);

  return (
    <Area>
      <CabecalhoAdmin titulo="Quem vem" texto="Veja quantas pessoas esperar em cada culto e prepare as cadeiras, o espaço das crianças e um abraço para cada uma." />
      <TiraDeCultos
        base="/admin/presencas"
        cultoId={cultoId}
        data={data}
        itens={proximos.map((p) => ({ cultoId: p.culto.id, nome: p.culto.nome, hora: p.culto.hora, data: p.ocorrencia.data, resumo: p.totalEsperado === 0 ? "Ninguém ainda" : plural(p.totalEsperado, "pessoa", "pessoas") }))}
      />

      <section aria-labelledby="dia" className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div>
            <h2 id="dia" className="text-secao text-marrom">
              {l.culto.nome}
            </h2>
            <p className="mt-1.5 text-guia">
              {formatarDataLonga(data)}
              {mesmoDia && `, às ${formatarHora(l.culto.hora)}`}
            </p>
          </div>
          <TrocarSemana base="/admin/presencas" cultoId={cultoId} data={data} agora={agora} />
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-10 gap-y-6 rounded-cartao bg-bege p-6 sm:p-8">
          <p className="flex items-end gap-4">
            <span className="text-[5.5rem] font-extrabold leading-[0.78] tracking-[-0.06em] tabular-nums text-marrom sm:text-[7rem]">{l.totalEsperado}</span>
            <span className="text-guia font-semibold leading-tight">
              {l.totalEsperado === 1 ? "pessoa" : "pessoas"}
              <br />
              {passou ? "confirmaram" : l.totalEsperado === 1 ? "esperada" : "esperadas"}
            </span>
          </p>
          <ul className="flex-1 space-y-1.5 font-medium sm:min-w-64 sm:border-l sm:border-areia sm:pl-10">
            <li>{plural(l.confirmados.length, "pessoa confirmou pelo app", "pessoas confirmaram pelo app")}</li>
            <li>{acompanhantes === 0 ? "Nenhum acompanhante" : plural(acompanhantes, "acompanhante", "acompanhantes")}</li>
            <li>{l.totalCriancas === 0 ? "Nenhuma criança entre eles" : `${plural(l.totalCriancas, "criança", "crianças")} entre eles`}</li>
          </ul>
          <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:*:flex-auto">
            {l.confirmados.length > 0 && <LinkCsv href={`/api/admin/exportar/presencas?culto=${encodeURIComponent(cultoId)}&data=${data}`} />}
            {!passou && (
              <LinkBotao href={`/admin/escalas?culto=${cultoId}&data=${data}`} variante="contorno" tamanho="pequeno">
                Escala deste dia
              </LinkBotao>
            )}
          </div>
        </div>

        {l.confirmados.length === 0 ? (
          <EstadoVazio icone={UsersRound} titulo={passou ? "Ninguém tinha confirmado neste dia" : "Ninguém confirmou ainda"} texto={passou ? "Isso só conta quem avisou pelo app." : "Lembre a família de confirmar pelo app. Leva um toque e ajuda quem prepara a casa."} />
        ) : (
          <ul className="mt-7" aria-label="Pessoas confirmadas">
            {l.confirmados.map((p) => (
              <li key={p.id} className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 border-t border-linha py-3.5 last:border-b md:grid-cols-[auto_minmax(0,1.3fr)_minmax(0,1fr)_auto_auto] md:gap-x-6">
                <Avatar nome={p.nome} />
                <p className="font-bold leading-snug">{p.nome}</p>
                <p className="max-md:col-start-2 max-md:-mt-1 text-[0.9375rem] text-suave">
                  {p.acompanhantes === 0 ? "Vem só" : `Traz ${plural(p.acompanhantes, "pessoa", "pessoas")}`}
                  {p.criancas > 0 && `, sendo ${plural(p.criancas, "criança", "crianças")}`}
                </p>
                {p.telefone && <Telefone numero={p.telefone} className="max-md:col-start-2 text-[0.9375rem]" />}
                <BotaoWhatsapp className="max-md:col-start-2 max-md:w-fit md:col-start-5" telefone={p.telefone} nome={p.nome} mensagem={`Oi, ${primeiroNome(p.nome)}! Aqui é da Igreja Arca. ${passou ? "Como você está?" : `Te esperamos no ${l.culto.nome}, ${formatarDataLonga(data)}.`}`}>
                  WhatsApp
                </BotaoWhatsapp>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Area>
  );
}
