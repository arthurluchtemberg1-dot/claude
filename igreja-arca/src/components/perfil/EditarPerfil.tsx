"use client";

import { ImagePlus, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Botao, type BotaoProps } from "@/components/ui/Botao";
import { CampoSelecao, CampoTexto, GrupoMarcacao, GrupoRadio, MensagemErro } from "@/components/ui/Campo";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { useAcao } from "@/components/ui/useAcao";
import { COMO_CONHECEU, type Resultado } from "@/lib/dominio";
import { acaoAtualizarPerfil } from "@/server/acoes/perfil";
import type { MeusDados } from "@/server/perfil";
import { CampoTelefone } from "./CampoTelefone";
import { reduzirFoto } from "./reduzirFoto";

export interface EditarPerfilProps {
  dados: MeusDados;
  ministerios: { id: string; nome: string }[];
  /** 'AAAA-MM-DD' em São Paulo. */
  hoje: string;
}

export function EditarPerfil({ dados, ministerios, hoje, ...botao }: EditarPerfilProps & Pick<BotaoProps, "variante" | "tamanho" | "className">) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Botao icone={Pencil} onClick={() => setAberto(true)} {...botao}>
        Editar meu perfil
      </Botao>
      {aberto && <Janela {...{ dados, ministerios, hoje }} aoFechar={() => setAberto(false)} />}
    </>
  );
}

function Janela({ dados, ministerios, hoje, aoFechar }: EditarPerfilProps & { aoFechar: () => void }) {
  const { executar, enviando, erro, campos } = useAcao(acaoAtualizarPerfil, { toastErro: false, aoSucesso: aoFechar });
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [remover, setRemover] = useState(false);
  const [preparando, setPreparando] = useState(false);
  const [erroFoto, setErroFoto] = useState<string | null>(null);
  const arquivo = useRef<HTMLInputElement>(null);
  const ocupado = enviando || preparando;

  useEffect(() => () => {
    if (foto) URL.revokeObjectURL(foto.url);
  }, [foto]);

  async function escolher(f: File | undefined) {
    if (!f) return;
    setErroFoto(null);
    setPreparando(true);
    try {
      const blob = await reduzirFoto(f);
      setFoto({ blob, url: URL.createObjectURL(blob) });
      setRemover(false);
    } catch (e) {
      setErroFoto(e instanceof Error ? e.message : "Não conseguimos abrir esta foto.");
    } finally {
      setPreparando(false);
      if (arquivo.current) arquivo.current.value = "";
    }
  }

  async function enviarFoto(blob: Blob): Promise<string | null> {
    const form = new FormData();
    form.set("uso", "avatar");
    form.set("arquivo", blob, "foto.jpg");
    try {
      const r = (await (await fetch("/api/fotos", { method: "POST", body: form })).json()) as Resultado<{ id: string }>;
      if (r.ok) return r.dados.id;
      setErroFoto(r.erro);
    } catch {
      setErroFoto("Não conseguimos enviar a foto agora. Confira a sua internet e tente de novo.");
    }
    return null;
  }

  async function salvar(d: FormData) {
    setErroFoto(null);
    let fotoId: string | null | undefined = remover ? null : undefined;
    if (foto) {
      setPreparando(true);
      const id = await enviarFoto(foto.blob);
      setPreparando(false);
      if (!id) return;
      fotoId = id;
    }
    executar({
      nome: String(d.get("nome")),
      telefone: String(d.get("telefone")),
      nascimento: String(d.get("nascimento")),
      comoConheceu: String(d.get("comoConheceu")) as (typeof COMO_CONHECEU)[number] | "",
      jaBatizado: d.get("jaBatizado") === "sim",
      ministeriosInteresse: d.getAll("ministeriosInteresse").map(String),
      fotoId,
    });
  }

  const mostrada = foto?.url ?? (remover ? null : dados.fotoUrl);
  return (
    <Modal aberto aoFechar={aoFechar} travado={ocupado} titulo="Editar meu perfil">
      <Formulario erros={campos} className="space-y-6" aoEnviar={(d) => void salvar(d)}>
        <div>
          <div className="flex items-center gap-5">
            <Avatar nome={dados.nome} foto={mostrada} tamanho="enorme" className="size-24!" />
            <div className="flex flex-col items-start gap-1">
              <Botao variante="suave" tamanho="pequeno" icone={ImagePlus} disabled={ocupado} carregando={preparando && !foto} onClick={() => arquivo.current?.click()}>
                {mostrada ? "Trocar foto" : "Escolher foto"}
              </Botao>
              {mostrada && (
                <Botao
                  variante="texto"
                  tamanho="pequeno"
                  icone={Trash2}
                  disabled={ocupado}
                  onClick={() => {
                    setFoto(null);
                    setRemover(true);
                  }}
                >
                  Tirar a foto
                </Botao>
              )}
            </div>
          </div>
          <input ref={arquivo} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" tabIndex={-1} aria-label="Foto do perfil" onChange={(e) => void escolher(e.target.files?.[0])} />
          <p className="mt-3 text-[0.9375rem] text-suave">Só quem tem conta na Arca vê a sua foto.</p>
          <div role="alert">
            <MensagemErro>{erroFoto ?? campos.fotoId}</MensagemErro>
          </div>
        </div>
        <CampoTexto rotulo="Nome completo" nome="nome" autoComplete="name" required maxLength={120} defaultValue={dados.nome} erro={campos.nome} />
        <CampoTelefone rotulo="WhatsApp" defaultValue={dados.telefone} erro={campos.telefone} />
        <CampoTexto rotulo="Data de nascimento" nome="nascimento" type="date" opcional min="1900-01-01" max={hoje} autoComplete="bday" defaultValue={dados.nascimento} erro={campos.nascimento} />
        <CampoSelecao rotulo="Como você conheceu a Arca?" nome="comoConheceu" vazio="Prefiro não dizer" opcoes={COMO_CONHECEU} defaultValue={dados.comoConheceu} erro={campos.comoConheceu} />
        <GrupoRadio
          legenda="Você já foi batizado nas águas?"
          nome="jaBatizado"
          compacto
          padrao={dados.jaBatizado ? "sim" : "nao"}
          opcoes={[
            { valor: "sim", rotulo: "Sim" },
            { valor: "nao", rotulo: "Ainda não" },
          ]}
        />
        {ministerios.length > 0 && <GrupoMarcacao legenda="Ministérios que chamam a sua atenção" opcional nome="ministeriosInteresse" padrao={dados.ministeriosInteresse} opcoes={ministerios.map((m) => ({ valor: m.id, rotulo: m.nome }))} />}
        <div role="alert">
          <MensagemErro>{Object.keys(campos).length === 0 ? erro : null}</MensagemErro>
        </div>
        <Botao type="submit" largo tamanho="grande" carregando={ocupado}>
          {ocupado ? "Guardando..." : "Guardar mudanças"}
        </Botao>
      </Formulario>
    </Modal>
  );
}
