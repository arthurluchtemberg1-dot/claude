"use client";

import { ArrowLeft, BookOpen, Check, Pencil, Star, Trash2, Undo2 } from "lucide-react";
import { useState } from "react";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { CampoArea, CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { Selo, SeloExemplo } from "@/components/ui/Selo";
import { useAcao } from "@/components/ui/useAcao";
import { CATEGORIAS_TESTEMUNHO, primeiroNome, ROTULO_CATEGORIA_TESTEMUNHO, type CategoriaTestemunho } from "@/lib/dominio";
import { acaoDestacarTestemunho, acaoEditarTestemunho, acaoExcluirTestemunho, acaoModerarTestemunho } from "@/server/acoes/testemunhos";
import type { TestemunhoAdmin } from "@/server/testemunhos";
import { ErroGeral } from "./Erro";
import { linkWhatsapp } from "./whatsapp";

type Tela = "ler" | "recusar" | "editar";

/** Abre a história inteira e concentra tudo o que dá para fazer com ela. */
export function ModeracaoTestemunho({ t }: { t: TestemunhoAdmin }) {
  const [tela, setTela] = useState<Tela | null>(null);
  const confirmar = useConfirmar();
  const fechar = () => setTela(null);
  const moderar = useAcao(acaoModerarTestemunho, { aoSucesso: fechar, toastErro: false });
  const destacar = useAcao(acaoDestacarTestemunho, { aoSucesso: fechar, toastErro: false });
  const editar = useAcao(acaoEditarTestemunho, { aoSucesso: () => setTela("ler"), toastErro: false });
  const excluir = useAcao(acaoExcluirTestemunho, { aoSucesso: fechar, toastErro: false });
  const ocupado = moderar.enviando || destacar.enviando || editar.enviando || excluir.enviando;
  const erro = moderar.erro ?? destacar.erro ?? excluir.erro;
  const zap = linkWhatsapp(t.autorTelefone, `Oi, ${primeiroNome(t.autorNome)}! Aqui é da liderança da Igreja Arca. Li o seu testemunho "${t.titulo}".`);
  const idForm = `f-${t.id}`;

  async function apagar() {
    if (await confirmar({ titulo: "Apagar este testemunho?", texto: `"${t.titulo}" some de vez, com a foto e os "Glória a Deus". Se só quer tirar do mural, use "Tirar do mural".`, confirmar: "Apagar de vez", perigo: true })) excluir.executar({ id: t.id });
  }

  const acoesLer = (
    <>
      {t.status !== "recusado" && (
        <Botao variante="contorno" icone={t.status === "aprovado" ? Undo2 : undefined} disabled={ocupado} onClick={() => setTela("recusar")}>
          {t.status === "aprovado" ? "Tirar do mural" : "Não publicar"}
        </Botao>
      )}
      {t.status !== "aprovado" ? (
        <Botao icone={Check} carregando={moderar.enviando} disabled={ocupado} onClick={() => moderar.executar({ id: t.id, decisao: "aprovado" })}>
          Publicar no mural
        </Botao>
      ) : (
        <Botao icone={Star} carregando={destacar.enviando} disabled={ocupado} onClick={() => destacar.executar({ id: t.id, destaque: !t.destaque })}>
          {t.destaque ? "Tirar o destaque" : "Destacar no início"}
        </Botao>
      )}
    </>
  );

  return (
    <>
      <Botao variante={t.status === "pendente" ? "primario" : "suave"} tamanho="pequeno" icone={BookOpen} onClick={() => setTela("ler")}>
        {t.status === "pendente" ? "Ler e decidir" : "Abrir"}
        <span className="sr-only">: {t.titulo}</span>
      </Botao>

      <Modal
        aberto={tela !== null}
        aoFechar={fechar}
        travado={ocupado}
        tamanho="grande"
        titulo={tela === "recusar" ? (t.status === "aprovado" ? "Tirar do mural?" : "Não publicar agora?") : tela === "editar" ? "Corrigir o texto" : t.titulo}
        texto={tela === "recusar" ? `${primeiroNome(t.autorNome) || "A pessoa"} recebe um aviso no app. Um recado seu ajuda a não machucar.` : tela === "editar" ? "Ajuste erros de escrita ou proteja nomes de outras pessoas. Preserve a voz de quem contou." : undefined}
        acoes={
          tela === "ler" ? (
            acoesLer
          ) : (
            <>
              <Botao variante="contorno" icone={ArrowLeft} disabled={ocupado} onClick={() => setTela("ler")}>
                Voltar
              </Botao>
              <Botao type="submit" form={idForm} carregando={ocupado}>
                {tela === "editar" ? "Salvar correções" : t.status === "aprovado" ? "Tirar do mural" : "Não publicar e avisar"}
              </Botao>
            </>
          )
        }
      >
        {tela === "ler" && (
          <article className="mx-auto max-w-[38rem]">
            <div className="flex flex-wrap items-center gap-2">
              <Selo>{ROTULO_CATEGORIA_TESTEMUNHO[t.categoria]}</Selo>
              {t.destaque && (
                <Selo tom="andamento" icone={Star}>
                  Em destaque
                </Selo>
              )}
              {t.exemplo && <SeloExemplo />}
            </div>
            <p className="mt-3 text-[0.9375rem] text-suave">
              Escrito por <strong className="font-semibold text-preto">{t.autorNome || "pessoa fictícia"}</strong>
              {t.anonimo && ", que pediu para não ser identificado no mural. Só a liderança vê este nome."}
            </p>
            {t.fotoUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- foto enviada, servida por rota própria
              <img src={t.fotoUrl} alt="Foto enviada com o testemunho" className="mt-5 max-h-96 w-full rounded-cartao bg-bege object-contain" />
            )}
            <p className="mt-5 whitespace-pre-line text-[1.0625rem] leading-[1.75]">{t.historia}</p>
            {(t.versiculo || t.versiculoRef) && (
              <blockquote className="mt-6 border-t-2 border-dourado pt-4 font-medium text-marrom">
                {t.versiculo}
                {t.versiculoRef && <footer className="mt-1 text-[0.9375rem] font-normal text-suave">{t.versiculoRef}</footer>}
              </blockquote>
            )}
            {t.status === "recusado" && t.motivoRecusa && (
              <p className="mt-6 rounded-campo bg-bege px-4 py-3">
                <strong>Recado enviado:</strong> {t.motivoRecusa}
              </p>
            )}
            <ErroGeral erro={erro} />
            <div className="mt-7 flex flex-wrap gap-2 border-t border-linha pt-4">
              {zap && (
                <LinkBotao href={zap} externo variante="suave" tamanho="pequeno">
                  Falar com {primeiroNome(t.autorNome)}
                </LinkBotao>
              )}
              <Botao variante="suave" tamanho="pequeno" icone={Pencil} disabled={ocupado} onClick={() => setTela("editar")}>
                Corrigir o texto
              </Botao>
              <Botao variante="perigo" tamanho="pequeno" icone={Trash2} carregando={excluir.enviando} disabled={ocupado} onClick={apagar}>
                Apagar
              </Botao>
            </div>
          </article>
        )}
        {tela === "recusar" && (
          <Formulario id={idForm} erros={moderar.campos} aoEnviar={(d) => moderar.executar({ id: t.id, decisao: "recusado", motivo: String(d.get("motivo") ?? "") })}>
            <CampoArea rotulo="Recado para a pessoa" nome="motivo" opcional rows={4} maxLength={500} contador placeholder="Ex.: Que história linda! Podemos conversar antes de publicar? Ela cita outras pessoas pelo nome." erro={moderar.campos.motivo} />
            <ErroGeral erro={moderar.erro} campos={moderar.campos} />
          </Formulario>
        )}
        {tela === "editar" && (
          <Formulario
            id={idForm}
            erros={editar.campos}
            className="space-y-5"
            aoEnviar={(d) => {
              const s = (k: string) => String(d.get(k) ?? "");
              editar.executar({ id: t.id, titulo: s("titulo"), categoria: s("categoria") as CategoriaTestemunho, historia: s("historia"), versiculo: s("versiculo"), versiculoRef: s("versiculoRef") });
            }}
          >
            <CampoTexto rotulo="Título" nome="titulo" defaultValue={t.titulo} maxLength={120} erro={editar.campos.titulo} />
            <CampoSelecao rotulo="Categoria" nome="categoria" defaultValue={t.categoria} opcoes={CATEGORIAS_TESTEMUNHO.map((c) => ({ valor: c, rotulo: ROTULO_CATEGORIA_TESTEMUNHO[c] }))} erro={editar.campos.categoria} />
            <CampoArea rotulo="História" nome="historia" rows={11} defaultValue={t.historia} maxLength={6000} erro={editar.campos.historia} />
            <CampoArea rotulo="Versículo" nome="versiculo" opcional rows={2} defaultValue={t.versiculo} maxLength={400} erro={editar.campos.versiculo} />
            <CampoTexto rotulo="Onde está na Bíblia" nome="versiculoRef" opcional defaultValue={t.versiculoRef} maxLength={60} erro={editar.campos.versiculoRef} />
            <ErroGeral erro={editar.erro} campos={editar.campos} />
          </Formulario>
        )}
      </Modal>
    </>
  );
}
