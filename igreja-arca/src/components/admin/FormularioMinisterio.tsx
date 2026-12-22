"use client";

import { Baby, BookOpen, CalendarCheck, Camera, Church, DoorOpen, HandHeart, HeartHandshake, House, Music, Save, UsersRound, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { CampoArea, CampoMarcacao, CampoTexto } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { Formulario } from "@/components/ui/Formulario";
import { useAcao } from "@/components/ui/useAcao";
import { acaoSalvarMinisterio } from "@/server/acoes/servir";
import type { Ministerio } from "@/server/servir";
import { ErroGeral } from "./Erro";
import { EscolherImagem, type Imagem } from "./EscolherImagem";

const ICONES: [string, string, LucideIcon][] = [
  ["door-open", "Porta aberta", DoorOpen],
  ["music", "Música", Music],
  ["camera", "Câmera", Camera],
  ["baby", "Criança", Baby],
  ["heart-handshake", "Mãos e coração", HeartHandshake],
  ["calendar-check", "Calendário", CalendarCheck],
  ["hand-heart", "Mão que ajuda", HandHeart],
  ["house", "Casa", House],
  ["users-round", "Pessoas", UsersRound],
  ["book-open", "Bíblia aberta", BookOpen],
  ["church", "Igreja", Church],
];
const LIDER_PADRAO = "Liderança do ministério";

export function FormularioMinisterio({ m }: { m?: Ministerio }) {
  const router = useRouter();
  const confirmar = useConfirmar();
  const [imagem, setImagem] = useState<Imagem>({ chave: m?.fotoChave ?? "", envio: null });
  const { executar, enviando, erro, campos } = useAcao(acaoSalvarMinisterio, { aoSucesso: (d) => (m ? undefined : router.replace(`/admin/ministerios/${d.id}#equipe`)) });
  const icone = m?.icone || "house";
  return (
    <Formulario
      erros={campos}
      className="max-w-2xl space-y-6"
      aoEnviar={async (d) => {
        const s = (k: string) => String(d.get(k) ?? "");
        const ativo = m ? d.get("ativo") === "on" : true;
        if (m?.ativo && !ativo && !(await confirmar({ titulo: `Esconder ${m.nome}?`, texto: "O ministério some do app e das escalas. A equipe e os textos ficam guardados para quando você quiser voltar.", confirmar: "Esconder", perigo: true }))) return;
        executar({
          id: m?.id,
          nome: s("nome"),
          liderNome: s("liderNome"),
          resumo: s("resumo"),
          oQueFaz: s("oQueFaz"),
          quandoServe: s("quandoServe"),
          perfil: s("perfil"),
          vagasTexto: s("vagasTexto"),
          vagasAbertas: d.get("vagasAbertas") === "on",
          naEscala: d.get("naEscala") === "on",
          ativo,
          fotoChave: imagem.chave,
          icone: s("icone"),
        });
      }}
    >
      <CampoTexto rotulo="Nome do ministério" nome="nome" required maxLength={80} defaultValue={m?.nome} erro={campos.nome} />
      <CampoTexto rotulo="Quem lidera" nome="liderNome" opcional maxLength={120} defaultValue={m?.liderNome === LIDER_PADRAO ? "" : m?.liderNome} placeholder={LIDER_PADRAO} ajuda={`Este nome aparece no app. Em branco, mostramos "${LIDER_PADRAO}".`} erro={campos.liderNome} />
      <CampoTexto rotulo="Em uma frase" nome="resumo" opcional maxLength={240} defaultValue={m?.resumo} erro={campos.resumo} />
      <CampoArea rotulo="O que faz" nome="oQueFaz" opcional rows={4} maxLength={1500} defaultValue={m?.oQueFaz} erro={campos.oQueFaz} />
      <CampoTexto rotulo="Quando serve" nome="quandoServe" opcional maxLength={300} defaultValue={m?.quandoServe} erro={campos.quandoServe} />
      <CampoArea rotulo="Quem combina com este lugar" nome="perfil" opcional rows={3} maxLength={600} defaultValue={m?.perfil} erro={campos.perfil} />
      <div className="space-y-2 rounded-cartao bg-bege/60 p-5 sm:p-6">
        <CampoMarcacao rotulo="Está recebendo voluntários" nome="vagasAbertas" defaultChecked={m?.vagasAbertas ?? true} ajuda="Desmarcado, ninguém consegue se inscrever." />
        <CampoTexto className="pb-2 pt-1" rotulo="Recado sobre as vagas" nome="vagasTexto" opcional maxLength={200} defaultValue={m?.vagasTexto} placeholder="Ex.: Aberto para novos voluntários" erro={campos.vagasTexto} />
        <CampoMarcacao rotulo="Entra na escala dos cultos" nome="naEscala" defaultChecked={m?.naEscala ?? true} />
        {m && <CampoMarcacao rotulo="Aparece no app" nome="ativo" defaultChecked={m.ativo} />}
      </div>
      <fieldset>
        <legend className="mb-2 font-semibold">Símbolo</legend>
        <div className="flex flex-wrap gap-2">
          {ICONES.map(([valor, nome, Icone]) => (
            <label key={valor} title={nome} className="flex h-14 w-12 items-end justify-center rounded-t-full rounded-b-lg border-[1.5px] border-campo bg-branco pb-3 text-marrom transition-colors hover:border-marrom has-checked:border-marrom has-checked:bg-marrom has-checked:text-creme has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-anel">
              <input type="radio" name="icone" value={valor} defaultChecked={valor === icone} className="sr-only" />
              <Icone aria-hidden className="size-5" strokeWidth={1.8} />
              <span className="sr-only">{nome}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <EscolherImagem valor={imagem} aoMudar={setImagem} erro={campos.fotoChave} />
      <ErroGeral erro={erro} campos={campos} />
      <div className="flex flex-col gap-2.5 border-t border-linha pt-6 sm:flex-row">
        <Botao type="submit" tamanho="grande" icone={Save} carregando={enviando}>
          {m ? "Salvar ministério" : "Criar ministério"}
        </Botao>
        <LinkBotao href="/admin/ministerios" variante="texto" tamanho="grande">
          Voltar à lista
        </LinkBotao>
      </div>
    </Formulario>
  );
}
