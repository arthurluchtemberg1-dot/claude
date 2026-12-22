"use client";

import { CalendarDays, Pin, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { CampoArea, CampoMarcacao, CampoSelecao, CampoTexto, GrupoRadio, MensagemErro } from "@/components/ui/Campo";
import { Foto } from "@/components/ui/Foto";
import { Formulario } from "@/components/ui/Formulario";
import { Selo } from "@/components/ui/Selo";
import { useAcao } from "@/components/ui/useAcao";
import { CATEGORIAS_AVISO, ROTULO_CATEGORIA_AVISO, type CategoriaAviso } from "@/lib/dominio";
import { fotos, type NomeFoto } from "@/lib/fotos";
import { formatarDataLonga, formatarHora } from "@/lib/tempo";
import { acaoSalvarAviso } from "@/server/acoes/avisos";
import type { EntradaAviso } from "@/server/avisos";
import { EscolherImagem, type Imagem } from "../EscolherImagem";

/** O texto pronto do aviso, como a família vai ver, ao lado do que está sendo escrito. */
function Previa({ dados, imagem, comData }: { dados: Partial<EntradaAviso>; imagem: Imagem; comData: boolean }) {
  return (
    <div className="arco-baixo overflow-hidden bg-branco shadow-alta">
      {(imagem.chave || imagem.envio) && (
        <div className="relative h-52">
          {imagem.envio ? (
            // eslint-disable-next-line @next/next/no-img-element -- foto enviada, servida por rota própria
            <img src={imagem.envio.url} alt="" className="size-full object-cover" />
          ) : (
            <Foto foto={fotos[imagem.chave as NomeFoto] ?? fotos.igreja} corte="faixa" tamanhos="24rem" decorativa />
          )}
        </div>
      )}
      <div className={imagem.chave || imagem.envio ? "p-6" : "px-6 pb-6 pt-14"}>
        <div className="flex flex-wrap gap-2">
          {dados.categoria && <Selo>{ROTULO_CATEGORIA_AVISO[dados.categoria]}</Selo>}
          {dados.fixado && (
            <Selo tom="andamento" icone={Pin}>
              No topo
            </Selo>
          )}
        </div>
        <p className="mt-3.5 text-secao text-marrom">{dados.titulo || "O título aparece aqui"}</p>
        {comData && dados.eventoData && (
          <p className="mt-2 flex items-start gap-2 font-semibold">
            <CalendarDays aria-hidden className="mt-0.5 size-5 shrink-0 text-marrom" strokeWidth={1.8} />
            {formatarDataLonga(dados.eventoData)}
            {dados.eventoHora && `, às ${formatarHora(dados.eventoHora)}`}
          </p>
        )}
        <p className="mt-3 line-clamp-[9] whitespace-pre-line text-suave">{dados.texto || "E o seu recado, aqui embaixo. Escreva como quem fala com alguém na porta da igreja."}</p>
      </div>
    </div>
  );
}

function lerFormulario(form: HTMLFormElement) {
  const d = new FormData(form);
  const s = (k: string) => String(d.get(k) ?? "");
  return {
    titulo: s("titulo"),
    texto: s("texto"),
    categoria: s("categoria") as CategoriaAviso,
    eventoData: s("eventoData"),
    eventoHora: s("eventoHora"),
    eventoFimHora: s("eventoFimHora"),
    local: s("local"),
    fixado: d.get("fixado") === "on",
    permiteInteresse: d.get("permiteInteresse") === "on",
  };
}

export function FormularioAviso({ inicial, fotoUrl, exemplo }: { inicial?: EntradaAviso; fotoUrl?: string | null; exemplo?: boolean }) {
  const router = useRouter();
  const [comData, setComData] = useState(!!inicial?.eventoData);
  const [imagem, setImagem] = useState<Imagem>({ chave: inicial?.fotoId ? "" : (inicial?.imagemChave ?? ""), envio: inicial?.fotoId && fotoUrl ? { id: inicial.fotoId, url: fotoUrl } : null });
  const [previa, setPrevia] = useState<Partial<EntradaAviso>>(inicial ?? {});
  const publicar = useRef(true);
  const [clicou, setClicou] = useState(true);
  const { executar, enviando, erro, campos } = useAcao(acaoSalvarAviso, { aoSucesso: () => router.push("/admin/avisos") });
  const jaPublicado = !!inicial?.id && inicial.publicado !== false;
  const escolher = (p: boolean) => {
    publicar.current = p;
    setClicou(p);
  };

  return (
    <div className="grid items-start gap-12 xl:grid-cols-[minmax(0,1fr)_23rem]">
      <Formulario
        erros={campos}
        className="max-w-2xl space-y-7"
        onChange={(e) => setPrevia(lerFormulario(e.currentTarget))}
        aoEnviar={(_, form) => {
          const d = lerFormulario(form);
          const semData = { eventoData: "", eventoHora: "", eventoFimHora: "", local: "", permiteInteresse: false };
          executar({ ...d, ...(comData ? {} : semData), id: inicial?.id, imagemChave: imagem.chave, fotoId: imagem.envio?.id ?? null, publicado: publicar.current });
        }}
      >
        {exemplo && <p className="rounded-campo bg-bege px-4 py-3 text-[0.9375rem]">Este aviso é um exemplo. Ao salvar, ele passa a ser da casa e não sai mais junto com o conteúdo de exemplo.</p>}
        <CampoTexto rotulo="Título" nome="titulo" required maxLength={120} defaultValue={inicial?.titulo} placeholder="Ex.: Santa Ceia neste domingo" erro={campos.titulo} />
        <CampoSelecao rotulo="Que tipo de recado é?" nome="categoria" required vazio="Escolha" defaultValue={inicial?.categoria ?? ""} opcoes={CATEGORIAS_AVISO.map((c) => ({ valor: c, rotulo: ROTULO_CATEGORIA_AVISO[c] }))} erro={campos.categoria} />
        <CampoArea rotulo="Recado" nome="texto" required rows={7} maxLength={4000} defaultValue={inicial?.texto} ajuda="Diga o que é, para quem é e o que a pessoa precisa levar." erro={campos.texto} />

        <GrupoRadio
          legenda="Tem dia e hora marcados?"
          nome="comData"
          compacto
          valor={comData ? "sim" : "nao"}
          aoMudar={(v) => setComData(v === "sim")}
          opcoes={[
            { valor: "nao", rotulo: "Não" },
            { valor: "sim", rotulo: "Sim, é um encontro" },
          ]}
        />
        {comData && (
          <div className="animate-surgir space-y-5 rounded-cartao bg-bege/60 p-5 sm:p-6">
            <div className="grid gap-5 sm:grid-cols-3">
              <CampoTexto rotulo="Dia" nome="eventoData" type="date" defaultValue={inicial?.eventoData} erro={campos.eventoData} />
              <CampoTexto rotulo="Começa às" nome="eventoHora" type="time" defaultValue={inicial?.eventoHora} erro={campos.eventoHora} />
              <CampoTexto rotulo="Termina às" nome="eventoFimHora" type="time" opcional defaultValue={inicial?.eventoFimHora} erro={campos.eventoFimHora} />
            </div>
            <CampoTexto rotulo="Onde" nome="local" opcional maxLength={160} defaultValue={inicial?.local} ajuda="Deixe em branco se for na igreja." erro={campos.local} />
            <CampoMarcacao rotulo="As pessoas podem confirmar presença" nome="permiteInteresse" defaultChecked={inicial?.permiteInteresse ?? true} ajuda="Você vê aqui no painel quem confirmou, com telefone." erro={campos.permiteInteresse} />
          </div>
        )}

        <EscolherImagem valor={imagem} aoMudar={setImagem} permiteEnvio erro={campos.fotoId ?? campos.imagemChave} />
        <CampoMarcacao rotulo="Fixar no topo do mural" nome="fixado" defaultChecked={inicial?.fixado} ajuda="Para o que ninguém pode perder. Use com poucos avisos." />

        {erro && (
          <div role="alert">
            <MensagemErro>{erro}</MensagemErro>
          </div>
        )}
        <div className="flex flex-col gap-2.5 border-t border-linha pt-6 sm:flex-row sm:flex-wrap">
          <Botao type="submit" tamanho="grande" icone={Send} carregando={enviando && clicou} disabled={enviando} onClick={() => escolher(true)}>
            {jaPublicado ? "Salvar mudanças" : "Publicar no mural"}
          </Botao>
          <Botao type="submit" tamanho="grande" variante="contorno" carregando={enviando && !clicou} disabled={enviando} onClick={() => escolher(false)}>
            {jaPublicado ? "Tirar do mural e guardar" : "Guardar rascunho"}
          </Botao>
          <LinkBotao href="/admin/avisos" variante="texto" tamanho="grande">
            Cancelar
          </LinkBotao>
        </div>
        {!jaPublicado && <p className="text-[0.9375rem] text-suave">Ao publicar, toda a família recebe uma notificação no app.</p>}
      </Formulario>

      <aside aria-label="Como vai ficar" className="xl:sticky xl:top-10">
        <h2 className="mb-4 text-cartao text-marrom">Como a família vai ver</h2>
        <div className="max-w-sm">
          <Previa dados={previa} imagem={imagem} comData={comData} />
        </div>
      </aside>
    </div>
  );
}
