"use client";

import { Clock3 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { CampoArea, CampoMarcacao, CampoSelecao, CampoTexto, MensagemErro } from "@/components/ui/Campo";
import { Formulario } from "@/components/ui/Formulario";
import { useAcao } from "@/components/ui/useAcao";
import { CATEGORIAS_TESTEMUNHO, ROTULO_CATEGORIA_TESTEMUNHO, type CategoriaTestemunho, type Resultado } from "@/lib/dominio";
import { acaoEnviarTestemunho } from "@/server/acoes/testemunhos";
import { CampoFoto } from "./CampoFoto";
import { useRascunho } from "./useRascunho";

const CATEGORIAS = CATEGORIAS_TESTEMUNHO.map((c) => ({ valor: c, rotulo: ROTULO_CATEGORIA_TESTEMUNHO[c] }));

export interface InicioTestemunho {
  categoria: CategoriaTestemunho;
  historia: string;
  anonimo: boolean;
  pedidoId: string;
}

async function enviarFoto(foto: Blob): Promise<Resultado<{ id: string }>> {
  const corpo = new FormData();
  corpo.set("arquivo", foto, "foto.jpg");
  corpo.set("uso", "testemunho");
  const r = await fetch("/api/fotos", { method: "POST", body: corpo });
  return (await r.json()) as Resultado<{ id: string }>;
}

interface Envio {
  dados: Omit<Parameters<typeof acaoEnviarTestemunho>[0], "fotoId">;
  foto: Blob | null;
}

export function FormularioTestemunho({ inicio }: { inicio: InicioTestemunho | null }) {
  const sessao = useSessao();
  const [foto, setFoto] = useState<Blob | null>(null);
  const [anonimo, setAnonimo] = useState(inicio?.anonimo ?? false);
  const [enviado, setEnviado] = useState<string | null>(null);
  const guardada = useRef<{ foto: Blob; id: string } | null>(null);
  const festa = useRef<HTMLHeadingElement>(null);
  const { caixa, esquecer } = useRascunho(`testemunho:${sessao?.nome ?? ""}:${inicio?.pedidoId ?? ""}`, ["titulo", "categoria", "historia", "versiculo", "versiculoRef"]);

  /** Primeiro a foto, depois a história. Se só a história falhar, a foto não é enviada de novo. */
  async function enviarTudo({ dados, foto }: Envio): Promise<Resultado<{ id: string }>> {
    let fotoId: string | null = null;
    if (foto) {
      if (guardada.current?.foto !== foto) {
        const r = await enviarFoto(foto);
        if (!r.ok) return r.codigo === "nao_autenticado" ? r : { ...r, campos: { fotoId: r.erro } };
        guardada.current = { foto, id: r.dados.id };
      }
      fotoId = guardada.current.id;
    }
    return acaoEnviarTestemunho({ ...dados, fotoId });
  }

  const { executar, enviando, erro, campos } = useAcao(enviarTudo, {
    mensagem: false,
    toastErro: false,
    aoSucesso: (d) => {
      esquecer();
      setEnviado(d.id);
    },
  });
  useEffect(() => {
    if (!enviado) return;
    window.scrollTo({ top: 0 });
    festa.current?.focus({ preventScroll: true });
  }, [enviado]);

  if (enviado) {
    return (
      <div className="arco-baixo tom-escuro animate-surgir bg-profundo px-6 pb-10 pt-20 text-center sm:px-12 sm:pb-14 sm:pt-28">
        <h2 ref={festa} tabIndex={-1} className="mx-auto max-w-[18ch] text-titulo outline-none">
          Sua história chegou. Obrigado por confiar ela à casa
        </h2>
        <p className="mx-auto mt-7 inline-flex min-h-11 items-center gap-2.5 rounded-full border-[1.5px] border-dashed border-areia px-5 font-semibold">
          <Clock3 aria-hidden className="size-5" strokeWidth={1.8} />
          Aguardando aprovação
        </p>
        <p className="mx-auto mt-6 max-w-[46ch] text-guia">A liderança vai ler com carinho antes de colocar no mural. Assim que isso acontecer, você recebe um aviso aqui no aplicativo.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <LinkBotao href={`/testemunhos/${enviado}`} variante="claro">
            Ver como vai ficar
          </LinkBotao>
          <LinkBotao href="/testemunhos" variante="contorno">
            Voltar ao mural
          </LinkBotao>
        </div>
      </div>
    );
  }

  const geral = erro && Object.keys(campos).length === 0 ? erro : null;
  return (
    <div ref={caixa}>
      <Formulario
        erros={campos}
        className="space-y-7 rounded-cartao bg-branco p-5 shadow-suave sm:p-9"
        aoEnviar={(d) =>
          executar({
            foto,
            dados: {
              titulo: String(d.get("titulo") ?? ""),
              categoria: String(d.get("categoria") ?? "") as CategoriaTestemunho,
              historia: String(d.get("historia") ?? ""),
              versiculo: String(d.get("versiculo") ?? ""),
              versiculoRef: String(d.get("versiculoRef") ?? ""),
              anonimo,
              pedidoId: inicio?.pedidoId ?? null,
            },
          })
        }
      >
        <CampoArea rotulo="O que Deus fez?" nome="historia" rows={11} maxLength={6000} contador required defaultValue={inicio?.historia} erro={campos.historia} ajuda="Escreva do jeito que você contaria para um amigo. Pule uma linha para separar os momentos." />
        <CampoTexto rotulo="Um título para a sua história" nome="titulo" maxLength={120} required erro={campos.titulo} ajuda="Pode ser a frase que você mais lembra desse dia." />
        <CampoSelecao rotulo="Com o que ela mais combina?" nome="categoria" vazio="Escolha uma categoria" opcoes={CATEGORIAS} required defaultValue={inicio?.categoria ?? ""} erro={campos.categoria} />
        <div className="grid gap-5 sm:grid-cols-[1.7fr_1fr]">
          <CampoTexto rotulo="Um versículo que marcou" nome="versiculo" maxLength={400} opcional erro={campos.versiculo} />
          <CampoTexto rotulo="Referência" nome="versiculoRef" maxLength={60} opcional placeholder="Salmos 40.2" erro={campos.versiculoRef} />
        </div>
        <CampoFoto rotulo="Uma foto desse momento" ajuda="Envie só fotos suas ou de quem concordou em aparecer." erro={campos.fotoId} aoMudar={setFoto} />
        <div className="rounded-campo bg-bege/60 px-4 py-3 sm:px-5">
          <CampoMarcacao rotulo={<span className="font-semibold">Publicar sem o meu nome</span>} nome="anonimo" checked={anonimo} onChange={(e) => setAnonimo(e.target.checked)} />
          <p aria-live="polite" className="pb-1 text-[0.9375rem] leading-snug text-marrom">
            No mural vai aparecer: <strong>{anonimo ? "Alguém da família" : sessao?.nome}</strong>.{anonimo && " Só a administração da Arca sabe quem escreveu."}
            {anonimo && foto && " Se você aparece na foto, as pessoas podem reconhecer você."}
          </p>
        </div>
        <p className="text-[0.9375rem] text-suave">Ao enviar, você autoriza a Arca a publicar esta história no mural, que qualquer pessoa pode ler. Você pode apagar quando quiser.</p>
        <div role="alert">
          <MensagemErro>{geral ?? (Object.keys(campos).length > 1 ? erro : null)}</MensagemErro>
        </div>
        <Botao type="submit" tamanho="grande" carregando={enviando} className="w-full sm:w-auto">
          {enviando ? "Enviando a sua história..." : "Enviar para a liderança"}
        </Botao>
      </Formulario>
    </div>
  );
}
