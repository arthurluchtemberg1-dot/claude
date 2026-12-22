import { ArrowRight, CalendarHeart } from "lucide-react";
import { Trilha } from "@/components/batismo/Trilha";
import { LinhaTarefa } from "@/components/organizacao/Tarefas";
import { Agenda, type ItemAgenda } from "@/components/perfil/Agenda";
import { ContaECuidados } from "@/components/perfil/ContaECuidados";
import { EditarPerfil } from "@/components/perfil/EditarPerfil";
import { Guardados } from "@/components/perfil/Guardados";
import { Jornada } from "@/components/perfil/Jornada";
import { Avatar, EstadoVazio, LinkBotao, Manuscrita, Recipiente, Secao } from "@/components/ui";
import { primeiroNome, ROTULO_PAPEL, temPapel } from "@/lib/dominio";
import { dataSP, formatarDia } from "@/lib/tempo";
import { meuPerfil } from "@/server/perfil";
import { listarMinisterios } from "@/server/servir";
import { exigirLogin } from "@/server/sessao";

export const metadata = { title: "Minha conta" };

export default async function Pagina() {
  const agora = new Date();
  const eu = await exigirLogin("/perfil");
  const [p, ministerios] = await Promise.all([meuPerfil(eu), listarMinisterios()]);
  const { dados, proximoPasso } = p;
  const feitos = p.trilha.filter((x) => x.concluido).length;

  const agenda: ItemAgenda[] = [
    ...p.presencas.proximas.map((x): ItemAgenda => ({ tipo: "culto", id: x.id, inicio: x.inicio, titulo: x.cultoNome, cultoId: x.cultoId, data: x.data, acompanhantes: x.acompanhantes, criancas: x.criancas })),
    ...p.eventos.flatMap((x): ItemAgenda[] => (x.eventoEm && !x.encerrado ? [{ tipo: "evento", id: x.id, inicio: x.eventoEm, titulo: x.titulo, acompanhantes: x.meusAcompanhantes }] : [])),
    ...p.escalas.map((x): ItemAgenda => ({ tipo: "escala", id: x.id, inicio: x.inicio, escala: x })),
  ].sort((a, b) => a.inicio.getTime() - b.inicio.getTime());

  return (
    <>
      <Recipiente className="grid items-end gap-10 pb-12 pt-9 sm:pt-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20 lg:pb-16">
        <header>
          <Avatar nome={dados.nome} foto={dados.fotoUrl} tamanho="enorme" />
          <h1 className="mt-7 text-titulo text-marrom">
            Que bom te ver aqui, {primeiroNome(dados.nome)}. Você faz parte desta <Manuscrita>casa</Manuscrita>.
          </h1>
          <p className="mt-5 text-suave">
            {ROTULO_PAPEL[dados.papel]}, com conta no app desde {formatarDia(dados.naFamiliaDesde)}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <EditarPerfil dados={dados} ministerios={ministerios.map((m) => ({ id: m.id, nome: m.nome }))} hoje={dataSP(agora)} variante="contorno" />
            {temPapel(dados.papel, "lider") && (
              <LinkBotao href={dados.papel === "admin" ? "/admin" : "/organizacao#escalas"} variante="suave">
                {dados.papel === "admin" ? "Abrir o painel" : "Cuidar das escalas"}
              </LinkBotao>
            )}
          </div>
        </header>
        <section aria-labelledby="proximo-passo" className="arco-baixo tom-escuro bg-profundo px-7 pb-8 pt-16 sm:px-9 sm:pb-10">
          <h2 id="proximo-passo" className="font-semibold text-areia">
            Seu próximo passo na família
          </h2>
          <p className="mt-2 text-secao">{proximoPasso.titulo}</p>
          <p className="mt-3 text-suave">{proximoPasso.texto}</p>
          <LinkBotao href={proximoPasso.link} variante="claro" className="mt-7" iconeDepois={ArrowRight}>
            {proximoPasso.emAndamento ? "Acompanhar" : proximoPasso.chamada}
          </LinkBotao>
        </section>
      </Recipiente>

      <Secao
        id="agenda"
        titulo="A sua agenda na casa"
        className="pt-8! sm:pt-10!"
        acao={
          agenda.length ? (
            <LinkBotao href="/cultos" variante="contorno">
              Confirmar outro culto
            </LinkBotao>
          ) : undefined
        }
      >
        {agenda.length ? (
          <div className={agenda.length > 1 ? "[&>ul]:grid [&>ul]:gap-x-16 [&>ul]:gap-y-9 [&>ul]:space-y-0 lg:[&>ul]:grid-cols-2" : undefined}>
            <Agenda itens={agenda} agora={agora} />
          </div>
        ) : (
          <EstadoVazio icone={CalendarHeart} titulo="Vamos marcar o próximo encontro?" texto="Confirme um culto e ele aparece aqui, junto com os eventos e as suas escalas." acao={<LinkBotao href="/cultos">Ver os cultos da semana</LinkBotao>} />
        )}
      </Secao>

      {p.tarefas.length > 0 && (
        <Recipiente className="pb-16 lg:pb-24">
          <section id="tarefas" aria-labelledby="tarefas-titulo" className="rounded-cartao bg-branco p-5 shadow-suave sm:p-9">
            <h2 id="tarefas-titulo" className="text-secao text-marrom">
              {p.tarefas.length === 1 ? "Tem uma tarefa da casa com você" : `Tem ${p.tarefas.length} tarefas da casa com você`}
            </h2>
            <ul className="mt-3 divide-y-[1.5px] divide-bege">
              {p.tarefas.map((t) => (
                <li key={t.id}>
                  <LinhaTarefa t={t} />
                </li>
              ))}
            </ul>
          </section>
        </Recipiente>
      )}

      <Secao id="jornada" tom="bege" arco>
        <div className="grid items-end gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <h2 className="text-titulo text-marrom">A sua jornada</h2>
            <p className="mt-4 max-w-[40ch] text-guia">
              {dados.papel === "visitante" && dados.jaMembro
                ? "Você contou que já é membro. Assim que a liderança confirmar, a próxima porta se abre aqui."
                : temPapel(dados.papel, "lider")
                  ? `Hoje você serve a casa como ${ROTULO_PAPEL[dados.papel].toLowerCase()}. Obrigado por carregar isso com a gente.`
                  : "Ninguém é mais da família por estar numa porta ou em outra. Elas só contam por onde você já passou."}
            </p>
            {dados.papel === "visitante" && !dados.jaMembro && (
              <LinkBotao href="/batismo#membresia" variante="contorno" className="mt-6">
                Quero ser membro
              </LinkBotao>
            )}
          </div>
          <Jornada etapas={p.jornada} />
        </div>
      </Secao>

      <Secao id="trilha">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-titulo text-marrom">Próximos passos de fé</h2>
            <p className="mt-4 max-w-[40ch] text-guia text-suave">{feitos === p.trilha.length ? "Você passou por todos eles. Agora, que tal ajudar alguém que está começando?" : feitos === 0 ? "Vá no seu tempo. O primeiro passo é sempre o mais bonito." : `Você já deu ${feitos} de ${p.trilha.length} passos. Continue no seu tempo.`}</p>
          </div>
          <Trilha passos={p.trilha} />
        </div>
      </Secao>

      <Secao id="guardados" titulo="O que você guardou na casa" className="pt-0!">
        <Guardados p={p} />
      </Secao>

      <Secao id="conta" className="pt-0!">
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <h2 className="text-titulo text-marrom">Conta e cuidados</h2>
            <p className="mt-4 max-w-[40ch] text-suave">Os seus dados são seus. Você pode ver, corrigir, levar ou apagar quando quiser.</p>
            <LinkBotao href="/privacidade" variante="texto" className="mt-2">
              Como cuidamos dos seus dados
            </LinkBotao>
          </div>
          <ContaECuidados email={dados.email} />
        </div>
      </Secao>
    </>
  );
}
