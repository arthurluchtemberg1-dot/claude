import { HeartHandshake } from "lucide-react";
import Link from "next/link";
import { CuidarCandidatura } from "@/components/admin/CuidarCandidatura";
import { comFiltros, escolha, type Busca } from "@/components/admin/dados";
import { FiltroSelecao } from "@/components/admin/FiltroSelecao";
import { Area, BotaoWhatsapp, CabecalhoAdmin, LinkCsv } from "@/components/admin/Pecas";
import { Filtros } from "@/components/ui/Abas";
import { Avatar } from "@/components/ui/Avatar";
import { LinkBotao } from "@/components/ui/Botao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Selo, TOM_STATUS } from "@/components/ui/Selo";
import { primeiroNome, ROTULO_STATUS_CANDIDATURA, STATUS_CANDIDATURA } from "@/lib/dominio";
import { haQuantoTempo } from "@/lib/tempo";
import { exigirPapelNaPagina } from "@/server/sessao";
import { listarCandidaturas, listarMinisterios } from "@/server/servir";

export const metadata = { title: "Voluntários" };

export default async function Voluntarios({ searchParams }: { searchParams: Busca }) {
  const eu = await exigirPapelNaPagina("admin", "/admin/voluntarios");
  const b = await searchParams;
  const status = escolha(b.status, STATUS_CANDIDATURA);
  const agora = new Date();
  const [todas, ministerios] = await Promise.all([listarCandidaturas(eu), listarMinisterios({ incluirInativos: true })]);
  const ministerio = escolha(
    b.ministerio,
    ministerios.map((m) => m.id),
  );
  const doMinisterio = todas.filter((c) => !ministerio || c.ministerioId === ministerio);
  const lista = doMinisterio.filter((c) => !status || c.status === status);
  const link = (s: string | null) => comFiltros("/admin/voluntarios", { status: s, ministerio });

  return (
    <Area>
      <CabecalhoAdmin
        titulo="Quem quer servir"
        texto="Cada inscrição é alguém dizendo que quer pertencer. Responda logo, mesmo que seja só para marcar uma conversa."
        acao={
          <>
            <LinkBotao href="/admin/escalas" tamanho="pequeno">
              Montar escalas
            </LinkBotao>
            {todas.length > 0 && <LinkCsv href="/api/admin/exportar/voluntarios" />}
          </>
        }
      />
      <Filtros
        rotulo="Andamento"
        valor={status ?? ""}
        opcoes={[{ valor: "", rotulo: "Todas", contagem: doMinisterio.length, href: link(null) }, ...STATUS_CANDIDATURA.map((s) => ({ valor: s, rotulo: ROTULO_STATUS_CANDIDATURA[s], contagem: doMinisterio.filter((c) => c.status === s).length, href: link(s) }))]}
      />
      <FiltroSelecao rotulo="Ministério" chave="ministerio" valor={ministerio ?? ""} vazio="Todos os ministérios" opcoes={ministerios.map((m) => ({ valor: m.id, rotulo: m.nome }))} />

      {lista.length === 0 ? (
        <EstadoVazio icone={HeartHandshake} titulo={todas.length === 0 ? "Ninguém se inscreveu ainda" : "Nenhuma inscrição por aqui"} texto={todas.length === 0 ? "As inscrições feitas na página Servir chegam aqui." : "Tente outro andamento ou outro ministério."} acao={todas.length > 0 && <LinkBotao href="/admin/voluntarios">Ver todas</LinkBotao>} />
      ) : (
        <ul className="mt-6">
          {lista.map((c) => (
            <li key={c.id} className="grid gap-x-10 gap-y-4 border-t border-linha py-7 lg:grid-cols-[16rem_1fr]">
              <div className="flex items-start gap-3.5">
                <Avatar nome={c.nome} />
                <div className="min-w-0">
                  <h2 className="font-bold leading-snug">{c.nome}</h2>
                  <p className="font-medium leading-snug text-marrom">
                    <Link href={`/admin/ministerios/${c.ministerioId}`} className="underline decoration-areia decoration-2 underline-offset-4 hover:decoration-current">
                      {c.ministerioNome}
                    </Link>
                  </p>
                  <p className="mt-1 text-[0.9375rem] text-suave">{haQuantoTempo(c.criadoEm, agora)}</p>
                  <Selo tom={TOM_STATUS[c.status]} className="mt-2">
                    {ROTULO_STATUS_CANDIDATURA[c.status]}
                  </Selo>
                </div>
              </div>
              <div className="min-w-0">
                <p className="max-w-[64ch] whitespace-pre-line text-[1.0625rem] leading-relaxed">{c.motivo}</p>
                <dl className="mt-4 grid gap-x-10 gap-y-3 text-[0.9375rem] sm:grid-cols-2">
                  <div>
                    <dt className="text-suave">Pode servir em</dt>
                    <dd className="font-medium">{c.disponibilidadeTexto || "Não disse"}</dd>
                  </div>
                  <div>
                    <dt className="text-suave">Experiência</dt>
                    <dd className="font-medium">{c.experiencia || "Não contou"}</dd>
                  </div>
                  {c.recadoLideranca && (
                    <div className="sm:col-span-2">
                      <dt className="text-suave">Último recado da liderança</dt>
                      <dd className="font-medium">{c.recadoLideranca}</dd>
                    </div>
                  )}
                </dl>
                <div className="mt-5 flex flex-wrap gap-2">
                  <CuidarCandidatura c={c} />
                  <BotaoWhatsapp telefone={c.telefone} nome={c.nome} variante="contorno" mensagem={`Oi, ${primeiroNome(c.nome)}! Aqui é da Igreja Arca. Vi que você quer servir em ${c.ministerioNome} e fiquei muito feliz. Quando podemos conversar?`}>
                    WhatsApp
                  </BotaoWhatsapp>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Area>
  );
}
