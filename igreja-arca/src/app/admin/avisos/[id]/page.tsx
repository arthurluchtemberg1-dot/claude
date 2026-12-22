import { UsersRound } from "lucide-react";
import { notFound } from "next/navigation";
import { AcoesAviso } from "@/components/admin/avisos/AcoesAviso";
import { FormularioAviso } from "@/components/admin/avisos/FormularioAviso";
import { Area, BotaoWhatsapp, CabecalhoAdmin, LinkCsv, Telefone } from "@/components/admin/Pecas";
import { plural } from "@/components/admin/whatsapp";
import { LinkBotao } from "@/components/ui/Botao";
import { Avatar } from "@/components/ui/Avatar";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { primeiroNome } from "@/lib/dominio";
import { avisoParaFormulario, listarInteressados, obterAviso } from "@/server/avisos";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Editar aviso" };

export default async function EditarAviso({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const eu = await exigirPapelNaPagina("admin", `/admin/avisos/${id}`);
  const [aviso, inicial] = await Promise.all([obterAviso(eu, id), avisoParaFormulario(eu, id)]);
  if (!aviso || !inicial) notFound();
  const pessoas = aviso.permiteInteresse || aviso.totalInteressados > 0 ? await listarInteressados(eu, id) : null;

  return (
    <Area>
      <CabecalhoAdmin
        titulo={aviso.titulo}
        texto={aviso.publicado ? (aviso.encerrado ? "Este encontro já aconteceu." : "Está no mural da família.") : "É um rascunho. Só a liderança vê."}
        acao={
          <>
            {pessoas && (
              <LinkBotao href="#confirmados" variante="suave" tamanho="pequeno" icone={UsersRound}>
                Ver quem confirmou
              </LinkBotao>
            )}
            <LinkBotao href={`/avisos/${id}`} variante="contorno" tamanho="pequeno">
              Abrir no app
            </LinkBotao>
          </>
        }
      />
      <FormularioAviso key={`${id}-${String(inicial.publicado)}`} inicial={inicial} fotoUrl={aviso.fotoUrl} exemplo={aviso.exemplo} />

      {pessoas && (
        <section id="confirmados" aria-labelledby="confirmados-titulo" className="mt-16 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="confirmados-titulo" className="text-secao text-marrom">
                Quem confirmou
              </h2>
              <p className="mt-1.5 text-suave">
                {pessoas.length === 0 ? "Ninguém ainda." : `${plural(aviso.totalInteressados, "pessoa esperada", "pessoas esperadas")}, contando quem vem junto.`}
              </p>
            </div>
            {pessoas.length > 0 && <LinkCsv href={`/api/admin/exportar/evento?id=${encodeURIComponent(id)}`} />}
          </div>
          {pessoas.length === 0 ? (
            <EstadoVazio icone={UsersRound} titulo="As confirmações aparecem aqui" texto="Compartilhe o aviso no grupo da igreja para mais gente ficar sabendo." />
          ) : (
            <ul className="mt-5">
              {pessoas.map((p) => (
                <li key={p.usuarioId} className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-linha py-3">
                  <Avatar nome={p.nome} />
                  <div className="min-w-40 flex-1">
                    <p className="font-bold leading-snug">{p.nome}</p>
                    <p className="text-[0.9375rem] text-suave">{p.acompanhantes === 0 ? "Vem só" : `Vem com mais ${plural(p.acompanhantes, "pessoa", "pessoas")}`}</p>
                  </div>
                  {p.telefone && <Telefone numero={p.telefone} />}
                  <BotaoWhatsapp telefone={p.telefone} nome={p.nome} mensagem={`Oi, ${primeiroNome(p.nome)}! Aqui é da Igreja Arca. Que bom que você vem: "${aviso.titulo}".`}>
                    WhatsApp
                  </BotaoWhatsapp>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section aria-label="Outras ações" className="mt-14 border-t border-linha pt-6">
        <AcoesAviso id={id} titulo={aviso.titulo} fixado={aviso.fixado} interessados={aviso.totalInteressados} soExcluir />
      </section>
    </Area>
  );
}
