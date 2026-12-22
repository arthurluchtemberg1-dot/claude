"use client";

import { CircleCheckBig, Copy, Download, ExternalLink } from "lucide-react";
import { useState, type ReactNode } from "react";
import { pedirInstalacao, useInstalacao, type Aparelho } from "@/components/pwa/instalacao";
import { Abas } from "@/components/ui/Abas";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { useToast } from "@/components/ui/Toast";
import { AndroidConfirmar, AndroidInstalar, AndroidMenu, ComputadorBarra, IphoneAdicionar, IphoneCompartilhar, IphoneConfirmar, TelaInicial } from "./Ilustracoes";

interface Passo {
  desenho: ReactNode;
  titulo: string;
  texto: string;
}

const IPHONE: Passo[] = [
  { desenho: <IphoneCompartilhar />, titulo: "No Safari, toque em Compartilhar", texto: "É o quadradinho com uma seta para cima. Se ele não estiver na barra, toque antes nos três pontinhos." },
  { desenho: <IphoneAdicionar />, titulo: "Escolha Adicionar à Tela de Início", texto: "Role a lista para baixo até encontrar. Em alguns aparelhos ela fica dentro de Ver Mais." },
  { desenho: <IphoneConfirmar />, titulo: "Toque em Adicionar", texto: "Fica no alto da tela. O nome Arca já vem escrito." },
  { desenho: <TelaInicial />, titulo: "Pronto, a Arca está na sua tela", texto: "Toque no ícone sempre que quiser voltar para casa." },
];
const ANDROID: Passo[] = [
  { desenho: <AndroidMenu />, titulo: "No Chrome, toque nos três pontinhos", texto: "Eles ficam no canto de cima, do lado direito." },
  { desenho: <AndroidInstalar />, titulo: "Escolha Adicionar à tela inicial", texto: "Em alguns celulares aparece escrito Instalar app. É a mesma coisa." },
  { desenho: <AndroidConfirmar />, titulo: "Toque em Instalar", texto: "Leva poucos segundos e quase não ocupa espaço." },
  { desenho: <TelaInicial />, titulo: "Pronto, a Arca está na sua tela", texto: "Se não achar o ícone, procure por Arca na lista de aplicativos." },
];

function Passos({ passos }: { passos: Passo[] }) {
  return (
    <ol className="grid gap-x-7 gap-y-11 pt-9 sm:grid-cols-2 lg:grid-cols-4">
      {passos.map((p, i) => (
        <li key={p.titulo}>
          {p.desenho}
          <h3 className="mt-5 flex gap-3 text-cartao text-marrom">
            <span className="text-[2.25rem] font-extrabold leading-[0.8] tracking-[-0.06em] tabular-nums">{i + 1}</span>
            <span>{p.titulo}</span>
          </h3>
          <p className="mt-2 text-suave">{p.texto}</p>
        </li>
      ))}
    </ol>
  );
}

function CopiarEndereco({ children }: { children: string }) {
  const toast = useToast();
  async function copiar() {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      toast.sucesso("Endereço copiado. Agora é só colar no navegador.");
    } catch {
      toast.erro(`Não deu para copiar. O endereço é ${window.location.host}`);
    }
  }
  return (
    <Botao icone={Copy} variante="suave" onClick={copiar}>
      {children}
    </Botao>
  );
}

/** Passo a passo por aparelho, com o botão do navegador quando ele existe. */
export function GuiaInstalar() {
  const i = useInstalacao();
  const [escolha, setEscolha] = useState<Aparelho | null>(null);
  const [resposta, setResposta] = useState<"dismissed" | null>(null);

  if (i?.instalado) {
    return (
      <div className="mx-auto max-w-xl animate-surgir text-center">
        <CircleCheckBig aria-hidden className="mx-auto size-14 text-dourado" strokeWidth={1.5} />
        <h2 className="mt-5 text-titulo text-marrom">A Arca já mora aqui</h2>
        <p className="mt-3 text-guia text-suave">{i.comoApp ? "Você está usando o aplicativo agora mesmo. Que tal ajudar alguém da família a instalar também?" : "O aplicativo já foi instalado neste aparelho. Procure o ícone Arca na sua tela de início."}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <LinkBotao href="/cultos">Ver os cultos da semana</LinkBotao>
          <CopiarEndereco>Copiar o endereço do app</CopiarEndereco>
        </div>
      </div>
    );
  }

  return (
    <div>
      {i?.dentroDeOutroApp && (
        <div role="note" className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-cartao bg-bege p-6">
          <ExternalLink aria-hidden className="size-8 shrink-0 text-marrom" strokeWidth={1.6} />
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="text-cartao text-marrom">Antes, abra no {i.aparelho === "iphone" ? "Safari" : "Chrome"}</h2>
            <p className="mt-1 text-marrom">Você está vendo a Arca por dentro de outro aplicativo, e por aqui não dá para instalar. Toque nos três pontinhos e em Abrir no navegador, ou copie o endereço.</p>
          </div>
          <CopiarEndereco>Copiar o endereço</CopiarEndereco>
        </div>
      )}
      {i?.podeInstalar && (
        <div className="mb-12 animate-surgir text-center">
          <Botao
            tamanho="grande"
            icone={Download}
            onClick={async () => {
              const r = await pedirInstalacao();
              setResposta(r === "dismissed" ? "dismissed" : null);
            }}
          >
            Instalar com um toque
          </Botao>
          <p className="mt-3 text-suave">O seu navegador já deixa instalar direto por aqui.</p>
        </div>
      )}
      {resposta && !i?.podeInstalar && (
        <p role="status" className="mb-10 text-center font-semibold">
          Sem problema. Quando quiser, é só seguir os passos abaixo.
        </p>
      )}
      <h2 className="sr-only">Passo a passo para instalar</h2>
      <Abas
        rotulo="Escolha o seu aparelho"
        ativa={escolha ?? i?.aparelho ?? "iphone"}
        aoMudar={(id) => setEscolha(id as Aparelho)}
        abas={[
          { id: "iphone", rotulo: "iPhone", conteudo: <Passos passos={IPHONE} /> },
          { id: "android", rotulo: "Android", conteudo: <Passos passos={ANDROID} /> },
          {
            id: "computador",
            rotulo: "Computador",
            conteudo: (
              <div className="grid items-center gap-x-14 gap-y-7 pt-9 md:grid-cols-2">
                <ComputadorBarra />
                <div>
                  <h3 className="text-secao text-marrom">No Chrome ou no Edge, clique no ícone de instalar</h3>
                  <p className="mt-3 max-w-[48ch] text-suave">Ele aparece no fim da barra de endereço. No Safari do Mac, abra o menu Arquivo e escolha Adicionar ao Dock.</p>
                  <p className="mt-3 max-w-[48ch] text-suave">Para ter a Arca no celular, mande o endereço para você mesmo e siga os passos do seu aparelho.</p>
                  <div className="mt-5">
                    <CopiarEndereco>Copiar o endereço do app</CopiarEndereco>
                  </div>
                </div>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
