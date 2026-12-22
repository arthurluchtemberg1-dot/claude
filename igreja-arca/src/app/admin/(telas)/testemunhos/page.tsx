import { BookHeart, EyeOff, Star } from "lucide-react";
import { comFiltros, escolha, type Busca } from "@/components/admin/dados";
import { ModeracaoTestemunho } from "@/components/admin/ModeracaoTestemunho";
import { Area, CabecalhoAdmin } from "@/components/admin/Pecas";
import { plural } from "@/components/admin/whatsapp";
import { Filtros } from "@/components/ui/Abas";
import { cx } from "@/components/ui/cx";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { SeloExemplo } from "@/components/ui/Selo";
import { ROTULO_CATEGORIA_TESTEMUNHO, STATUS_MODERACAO } from "@/lib/dominio";
import { formatarDia } from "@/lib/tempo";
import { exigirPapelNaPagina } from "@/server/sessao";
import { listarTestemunhosAdmin } from "@/server/testemunhos";

export const metadata = { title: "Testemunhos no painel" };

export default async function Testemunhos({ searchParams }: { searchParams: Busca }) {
  const eu = await exigirPapelNaPagina("admin", "/admin/testemunhos");
  const status = escolha((await searchParams).status, STATUS_MODERACAO) ?? "pendente";
  const todos = await listarTestemunhosAdmin(eu);
  const de = (s: string) => todos.filter((t) => t.status === s);
  // Pendentes: quem espera há mais tempo vem primeiro.
  const lista = status === "pendente" ? de(status).reverse() : de(status);
  const link = (s: string) => comFiltros("/admin/testemunhos", { status: s === "pendente" ? null : s });

  return (
    <Area>
      <CabecalhoAdmin titulo="Testemunhos" texto="Alguém abriu o coração e espera por você. Leia com calma: só vai para o mural o que você aprovar." />
      <Filtros
        rotulo="Situação dos testemunhos"
        valor={status}
        opcoes={[
          { valor: "pendente", rotulo: "Esperando leitura", contagem: de("pendente").length, href: link("pendente") },
          { valor: "aprovado", rotulo: "No mural", contagem: de("aprovado").length, href: link("aprovado") },
          { valor: "recusado", rotulo: "Não publicados", contagem: de("recusado").length, href: link("recusado") },
        ]}
      />
      {lista.length === 0 ? (
        <EstadoVazio
          icone={BookHeart}
          titulo={status === "pendente" ? "Tudo lido por aqui" : status === "aprovado" ? "O mural ainda está vazio" : "Nenhum testemunho ficou de fora"}
          texto={status === "pendente" ? "Quando alguém contar o que Deus fez, a história chega aqui primeiro." : status === "aprovado" ? "Que tal convidar alguém para contar a sua história no próximo culto?" : undefined}
        />
      ) : (
        <ul className={cx("mt-6", status === "pendente" ? "grid gap-6 lg:grid-cols-2" : "")}>
          {lista.map((t) => (
            <li key={t.id} className={status === "pendente" ? "arco-baixo flex flex-col bg-branco px-6 pb-6 pt-12 shadow-suave sm:px-8" : "grid items-center gap-x-6 gap-y-3 border-t border-linha py-5 sm:grid-cols-[1fr_auto]"}>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.9375rem] text-suave">
                  <span className="font-semibold text-marrom">{ROTULO_CATEGORIA_TESTEMUNHO[t.categoria]}</span>
                  <span>{formatarDia(t.enviadoEm)}</span>
                  {t.destaque && (
                    <span className="inline-flex items-center gap-1 font-semibold text-marrom">
                      <Star aria-hidden className="size-4 fill-dourado text-dourado" /> Em destaque no início
                    </span>
                  )}
                  {t.exemplo && <SeloExemplo />}
                </p>
                <h2 className={cx("mt-1.5 text-marrom", status === "pendente" ? "text-secao" : "text-cartao")}>{t.titulo}</h2>
                <p className={cx("mt-2 text-suave", status === "pendente" ? "line-clamp-5" : "line-clamp-2 max-w-[70ch] text-[0.9375rem]")}>{t.historia}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-2 text-[0.9375rem] font-medium">
                  {t.autorNome || "Pessoa fictícia"}
                  {t.anonimo && (
                    <span className="inline-flex items-center gap-1.5 text-suave">
                      <EyeOff aria-hidden className="size-4" /> no mural sai como anônimo
                    </span>
                  )}
                  {t.status === "aprovado" && <span className="text-suave">{plural(t.glorias, "\"Glória a Deus\"", "\"Glória a Deus\"")}</span>}
                </p>
              </div>
              <div className={status === "pendente" ? "mt-6" : undefined}>
                <ModeracaoTestemunho t={t} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Area>
  );
}
