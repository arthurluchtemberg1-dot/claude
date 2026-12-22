import { ArrowRight, Check, Coffee, MapPin, Plus } from "lucide-react";
import Link from "next/link";
import { filaDoPainel, numerosDoPainel } from "@/components/admin/dados";
import { Area } from "@/components/admin/Pecas";
import { plural } from "@/components/admin/whatsapp";
import { LinkBotao } from "@/components/ui/Botao";
import { FotoArco } from "@/components/ui/Foto";
import { primeiroNome } from "@/lib/dominio";
import { fotos, type NomeFoto } from "@/lib/fotos";
import { formatarHora, quandoRelativo, saudacaoPorHorario } from "@/lib/tempo";
import { obterConfig } from "@/server/config";
import { resumoProximasPresencas } from "@/server/cultos";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Hoje no painel" };

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default async function Hoje() {
  const eu = await exigirPapelNaPagina("admin", "/admin");
  const agora = new Date();
  const [n, fila, cultos, cfg] = await Promise.all([numerosDoPainel(), filaDoPainel(), resumoProximasPresencas(eu, 1, agora), obterConfig()]);
  const proximo = cultos[0];
  const esperando = fila.reduce((s, i) => s + i.n, 0);
  const numeros: { n: number; texto: string; href: string }[] = [
    { n: n.membros, texto: n.membros === 1 ? "membro cadastrado" : "membros cadastrados", href: "/admin/usuarios" },
    { n: n.novosNaSemana, texto: n.novosNaSemana === 1 ? "cadastro novo nesta semana" : "cadastros novos nesta semana", href: "/admin/usuarios" },
    { n: n.pedidosAtivos, texto: n.pedidosAtivos === 1 ? "pedido de oração aberto" : "pedidos de oração abertos", href: "/admin/oracao" },
    { n: n.testemunhosPendentes, texto: n.testemunhosPendentes === 1 ? "história aguardando leitura" : "histórias aguardando leitura", href: "/admin/testemunhos" },
    { n: n.candidaturasAbertas, texto: n.candidaturasAbertas === 1 ? "inscrição para servir em aberto" : "inscrições para servir em aberto", href: "/admin/voluntarios" },
    { n: n.interessadosBatismo, texto: n.interessadosBatismo === 1 ? "pessoa quer se batizar" : "pessoas querem se batizar", href: "/admin/solicitacoes?tipo=batismo" },
    { n: n.interessadosMembresia, texto: n.interessadosMembresia === 1 ? "pessoa quer ser membro" : "pessoas querem ser membros", href: "/admin/solicitacoes?tipo=membresia" },
  ];
  const faltaCasa = [
    !cfg.endereco && { texto: "O endereço da igreja, para o botão “Como chegar” funcionar", href: "/admin/configuracoes#endereco" },
    !cfg.whatsapp && { texto: "O WhatsApp da igreja, para as pessoas conseguirem chamar", href: "/admin/configuracoes#contatos" },
  ].filter((x) => !!x);

  return (
    <>
      <header className="tom-escuro relative isolate overflow-hidden bg-profundo">
        <span aria-hidden className="absolute -right-[16rem] top-10 -z-10 size-[44rem] rounded-full border-[1.5px] border-dourado/30 max-lg:hidden" />
        <Area className="grid items-end gap-9 pb-[clamp(4.5rem,9vw,8.5rem)] pt-9 md:grid-cols-[1fr_minmax(0,20rem)] lg:gap-16 lg:pt-14">
          <div className="animate-surgir md:pb-6">
            <h1 className="text-titulo">
              {saudacaoPorHorario(agora)}, {primeiroNome(eu.nome)}.
              <span className="mt-1 block text-areia">{esperando === 0 ? "A casa está em dia." : esperando === 1 ? "Tem uma coisa esperando por você." : `Tem ${esperando} coisas esperando por você.`}</span>
            </h1>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <LinkBotao href="/admin/avisos/novo" variante="claro" icone={Plus}>
                Escrever um aviso
              </LinkBotao>
              {proximo && (
                <LinkBotao href={`/admin/escalas?culto=${proximo.culto.id}&data=${proximo.ocorrencia.data}`} variante="contorno">
                  Montar a escala
                </LinkBotao>
              )}
            </div>
          </div>
          {proximo && (
            <Link href={`/admin/presencas?culto=${proximo.culto.id}&data=${proximo.ocorrencia.data}`} className="group block w-full rounded-cartao max-md:max-w-sm">
              <FotoArco foto={fotos[proximo.culto.fotoChave as NomeFoto] ?? fotos.igreja} veu decorativa prioridade tamanhos="20rem" proporcao="5/6">
                <p className="font-semibold">
                  {proximo.ocorrencia.emAndamento ? "Acontecendo agora" : `${maiuscula(quandoRelativo(proximo.ocorrencia.data, agora))}, às ${formatarHora(proximo.culto.hora)}`}
                  <span className="block font-medium text-areia">{proximo.culto.nome}</span>
                </p>
                <p className="mt-2 flex items-end gap-2.5">
                  <span className="text-[4rem] font-extrabold leading-[0.85] tracking-[-0.05em] tabular-nums">{proximo.totalEsperado}</span>
                  <span className="pb-0.5 leading-tight">{proximo.totalEsperado === 1 ? "pessoa esperada" : "pessoas esperadas"}</span>
                </p>
                <p className="mt-3 flex items-center gap-2 text-[0.9375rem] font-semibold underline decoration-dourado decoration-2 underline-offset-[6px]">
                  Ver quem vem <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                </p>
              </FotoArco>
            </Link>
          )}
        </Area>
        <span aria-hidden className="arco-baixo-reto absolute inset-x-0 bottom-[clamp(-5.5rem,-6vw,-2rem)] h-[clamp(3.75rem,11vw,10rem)] bg-creme" />
      </header>

      <Area className="grid gap-x-16 gap-y-14 pt-8 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section aria-labelledby="fila">
          <h2 id="fila" className="text-secao text-marrom">
            {fila.length ? "Precisa de você" : "Nada esperando"}
          </h2>
          {fila.length === 0 ? (
            <p className="mt-4 flex items-start gap-4 text-guia text-suave">
              <Coffee aria-hidden className="mt-1 size-7 shrink-0 text-marrom" strokeWidth={1.6} />
              Ninguém ficou sem resposta. Bom momento para um café e para orar pelos pedidos da família.
            </p>
          ) : (
            <ul className="mt-4">
              {fila.map((i) => (
                <li key={i.chave} className="border-t border-linha last:border-b">
                  <Link href={i.href} className="group -mx-3 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 rounded-campo px-3 py-4 transition-colors hover:bg-bege/50 sm:grid-cols-[auto_1fr_auto]">
                    <span aria-hidden className="flex h-14 w-11 items-end justify-center self-start rounded-t-full rounded-b-lg bg-bege pb-3 text-marrom transition-colors group-hover:bg-marrom group-hover:text-creme">
                      <i.icone className="size-5" strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold leading-snug">{i.titulo}</span>
                      <span className="mt-0.5 block text-[0.9375rem] leading-snug text-suave">{i.detalhe}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-[6px] max-sm:col-start-2 max-sm:pt-1.5">
                      {i.acao} <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="semana">
          <h2 id="semana" className="text-secao text-marrom">
            Quem vem nesta semana
          </h2>
          <ul className="mt-4">
            {cultos.map((c) => (
              <li key={c.culto.id} className="border-t border-linha last:border-b">
                <Link href={`/admin/presencas?culto=${c.culto.id}&data=${c.ocorrencia.data}`} className="-mx-3 flex min-h-18 items-center gap-4 rounded-campo px-3 py-3 transition-colors hover:bg-bege/50">
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-snug">{c.culto.nome}</span>
                    <span className="block text-[0.9375rem] text-suave">
                      {maiuscula(quandoRelativo(c.ocorrencia.data, agora))}, {formatarHora(c.culto.hora)}
                      {c.totalCriancas > 0 && `, com ${plural(c.totalCriancas, "criança", "crianças")}`}
                    </span>
                  </span>
                  <span className="text-right leading-none">
                    <span className="block text-3xl font-extrabold tracking-[-0.04em] tabular-nums text-marrom">{c.totalEsperado}</span>
                    <span className="text-[0.875rem] text-suave">{c.totalEsperado === 1 ? "pessoa" : "pessoas"}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {cultos.length === 0 && <p className="mt-3 text-suave">Nenhum culto está ativo. Confira os horários em Configurações.</p>}
        </section>
      </Area>

      <Area className="pt-16">
        <section aria-labelledby="numeros" className="arco-baixo bg-bege px-6 pb-8 pt-14 sm:px-10 sm:pb-11 sm:pt-20">
          <h2 id="numeros" className="text-center text-secao text-marrom">
            A família em números
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4 lg:gap-x-10">
            {numeros.map((x, i) => (
              <li key={x.texto} className={i === 0 ? "col-span-2 md:row-span-3 max-md:border-b max-md:border-areia max-md:pb-7 md:border-r md:border-areia" : undefined}>
                <Link href={x.href} className="group block rounded-xl">
                  <span className={i === 0 ? "block text-[6.5rem] font-extrabold leading-[0.85] tracking-[-0.06em] tabular-nums text-marrom lg:text-[9rem]" : "block text-[2.5rem] font-extrabold leading-none tracking-[-0.04em] tabular-nums text-marrom"}>{x.n}</span>
                  <span className={i === 0 ? "mt-3 block text-guia font-semibold group-hover:underline" : "mt-1.5 block text-[0.9375rem] font-medium leading-snug text-profundo group-hover:underline"}>{x.texto}</span>
                  {i === 0 && <span className="mt-0.5 block text-marrom">de {plural(n.contas, "conta", "contas")} no app</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </Area>

      {(faltaCasa.length > 0 || n.exemplos.total > 0) && (
        <Area className="grid gap-x-16 gap-y-10 pt-14 md:grid-cols-2">
          {faltaCasa.length > 0 && (
            <section aria-labelledby="falta">
              <h2 id="falta" className="text-cartao text-marrom">
                Falta preencher
              </h2>
              <ul className="mt-2">
                {faltaCasa.map((f) => (
                  <li key={f.href}>
                    <Link href={f.href} className="flex min-h-12 items-start gap-3 py-2.5 leading-snug underline decoration-areia decoration-2 underline-offset-4 hover:decoration-current">
                      <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-marrom" strokeWidth={1.8} />
                      {f.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {n.exemplos.total > 0 && (
            <section aria-labelledby="exemplos">
              <h2 id="exemplos" className="text-cartao text-marrom">
                O app ainda tem conteúdo de exemplo
              </h2>
              <p className="mt-2 text-suave">
                {[plural(n.exemplos.avisos, "aviso", "avisos"), plural(n.exemplos.testemunhos, "testemunho", "testemunhos"), plural(n.exemplos.pedidos, "pedido de oração", "pedidos de oração"), plural(n.exemplos.pessoas, "pessoa fictícia", "pessoas fictícias")].join(", ")}. Eles também entram nas contas acima.
              </p>
              <LinkBotao href="/admin/configuracoes#exemplos" variante="texto" tamanho="pequeno" icone={Check}>
                Limpar quando a casa estiver pronta
              </LinkBotao>
            </section>
          )}
        </Area>
      )}
    </>
  );
}
