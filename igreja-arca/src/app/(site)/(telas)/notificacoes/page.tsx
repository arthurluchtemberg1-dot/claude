import { BellRing } from "lucide-react";
import { ListaNotificacoes, type ItemNotificacao } from "@/components/notificacoes/Lista";
import { LinkBotao } from "@/components/ui/Botao";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Recipiente } from "@/components/ui/Texto";
import { dataSP, haQuantoTempo, somarDias } from "@/lib/tempo";
import { listarNotificacoes } from "@/server/notificacoes";
import { exigirLogin } from "@/server/sessao";

export const metadata = { title: "Notificações", robots: { index: false } };

export default async function Notificacoes() {
  const eu = await exigirLogin("/notificacoes");
  const agora = new Date();
  const lista = await listarNotificacoes(eu, 100);
  const hoje = dataSP(agora);
  const semana = somarDias(hoje, -6);
  const grupos: { titulo: string; itens: ItemNotificacao[] }[] = [
    { titulo: "Hoje", itens: [] },
    { titulo: "Nos últimos dias", itens: [] },
    { titulo: "Mais antigas", itens: [] },
  ];
  for (const n of lista) {
    const dia = dataSP(n.criadoEm);
    grupos[dia >= hoje ? 0 : dia >= semana ? 1 : 2]!.itens.push({ id: n.id, tipo: n.tipo, titulo: n.titulo, texto: n.texto, link: n.link, lida: n.lida, quando: haQuantoTempo(n.criadoEm, agora) });
  }

  return (
    <>
      <CabecalhoPagina forma="simples" titulo="Recados para você" />
      <Recipiente className="pb-20 pt-4 sm:pb-28">
        {lista.length > 0 ? (
          <div className="max-w-3xl">
            <ListaNotificacoes grupos={grupos.filter((g) => g.itens.length)} naoLidas={lista.filter((n) => !n.lida).length} />
          </div>
        ) : (
          <EstadoVazio
            icone={BellRing}
            titulo="Nenhum recado por enquanto"
            texto="Quando sair um aviso, alguém orar por você ou o seu culto estiver chegando, a gente te conta aqui."
            acao={<LinkBotao href="/cultos">Confirmar presença em um culto</LinkBotao>}
          />
        )}
      </Recipiente>
    </>
  );
}
