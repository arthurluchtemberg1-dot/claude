"use client";

import { Clock, MapPin, Pencil, Save, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { CampoArea, CampoMarcacao, CampoSelecao, CampoTexto } from "@/components/ui/Campo";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { Formulario } from "@/components/ui/Formulario";
import { Modal } from "@/components/ui/Modal";
import { Selo } from "@/components/ui/Selo";
import { useAcao } from "@/components/ui/useAcao";
import { DIAS_SEMANA, formatarHora, nomeDiaSemana } from "@/lib/tempo";
import { acaoAtualizarConfig, acaoRemoverExemplos } from "@/server/acoes/admin";
import { acaoAtualizarCulto } from "@/server/acoes/cultos";
import type { ContagemExemplos } from "@/server/admin";
import type { Configuracoes } from "@/server/config";
import type { Culto } from "@/server/cultos";
import { ErroGeral } from "./Erro";
import { comDdi, plural } from "./whatsapp";

function BlocoConfig<K extends keyof Configuracoes>({ chaves, transformar, children }: { chaves: K[]; transformar?: Partial<Record<K, (v: string) => string>>; children: (campos: Record<string, string>) => ReactNode }) {
  const { executar, enviando, erro, campos } = useAcao(acaoAtualizarConfig, { toastErro: false });
  return (
    <Formulario
      erros={campos}
      className="space-y-5"
      aoEnviar={(d) => {
        const e: Partial<Configuracoes> = {};
        for (const k of chaves) {
          const v = String(d.get(k) ?? "");
          e[k] = (transformar?.[k]?.(v) ?? v) as Configuracoes[K];
        }
        executar(e);
      }}
    >
      {children(campos)}
      {Object.keys(campos).length === 0 && <ErroGeral erro={erro} />}
      <Botao type="submit" icone={Save} carregando={enviando}>
        Salvar
      </Botao>
    </Formulario>
  );
}

export function FormularioEndereco({ cfg, mapa }: { cfg: Configuracoes; mapa: string | null }) {
  return (
    <>
      <BlocoConfig chaves={["endereco", "enderecoComplemento", "linkMapa"]}>
        {(c) => (
          <>
            <CampoTexto rotulo="Endereço" nome="endereco" autoComplete="off" maxLength={240} defaultValue={cfg.endereco} placeholder="Rua, número, bairro e cidade" ajuda='Assim que salvar, o botão "Como chegar" passa a funcionar em todo o app.' erro={c.endereco} />
            <CampoTexto rotulo="Ponto de referência" nome="enderecoComplemento" opcional maxLength={160} defaultValue={cfg.enderecoComplemento} placeholder="Ex.: ao lado da padaria, portão marrom" erro={c.enderecoComplemento} />
            <CampoTexto rotulo="Link do mapa" nome="linkMapa" type="url" inputMode="url" opcional maxLength={400} defaultValue={cfg.linkMapa} placeholder="https://maps.app.goo.gl/..." ajuda="Use só se o mapa abrir no lugar errado. No Google Maps, toque em Compartilhar e cole aqui." erro={c.linkMapa} />
          </>
        )}
      </BlocoConfig>
      {mapa && (
        <LinkBotao className="mt-3" href={mapa} externo variante="texto" tamanho="pequeno" icone={MapPin}>
          Conferir no mapa
        </LinkBotao>
      )}
    </>
  );
}

/** 5511912345678 → 55 11 91234-5678, mais fácil de conferir. */
function mostrarWhatsapp(n: string) {
  const m = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(n);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : n ? `+${n}` : "";
}

export function FormularioContatos({ cfg }: { cfg: Configuracoes }) {
  return (
    <BlocoConfig chaves={["whatsapp", "instagram", "instagramPastor", "emailContato"]} transformar={{ whatsapp: comDdi }}>
      {(c) => (
        <>
          <CampoTexto rotulo="WhatsApp da igreja" nome="whatsapp" type="tel" inputMode="tel" opcional defaultValue={mostrarWhatsapp(cfg.whatsapp)} placeholder="(11) 91234-5678" ajuda="Com DDD. Aparece no app para qualquer pessoa chamar." erro={c.whatsapp && "Confira o número: precisa do DDD, por exemplo (11) 91234-5678."} />
          <CampoTexto rotulo="Instagram da igreja" nome="instagram" autoCapitalize="none" spellCheck={false} defaultValue={cfg.instagram} placeholder="igrejaarcaa" erro={c.instagram} />
          <CampoTexto rotulo="Instagram do pastor" nome="instagramPastor" autoCapitalize="none" spellCheck={false} opcional defaultValue={cfg.instagramPastor} erro={c.instagramPastor} />
          <CampoTexto rotulo="E-mail de contato" nome="emailContato" type="email" opcional defaultValue={cfg.emailContato} erro={c.emailContato} />
        </>
      )}
    </BlocoConfig>
  );
}

export function FormularioTextos({ cfg }: { cfg: Configuracoes }) {
  return (
    <BlocoConfig chaves={["textoBoasVindas", "fraseDaCasa"]}>
      {(c) => (
        <>
          <CampoArea rotulo="Boas-vindas" nome="textoBoasVindas" rows={5} maxLength={600} contador defaultValue={cfg.textoBoasVindas} ajuda="É o que quem está chegando lê primeiro." erro={c.textoBoasVindas} />
          <CampoTexto rotulo="Frase da casa" nome="fraseDaCasa" maxLength={160} defaultValue={cfg.fraseDaCasa} erro={c.fraseDaCasa} />
        </>
      )}
    </BlocoConfig>
  );
}

export function EditarCulto({ culto: c }: { culto: Culto }) {
  const [aberto, setAberto] = useState(false);
  const confirmar = useConfirmar();
  const { executar, enviando, erro, campos, limparErros } = useAcao(acaoAtualizarCulto, { aoSucesso: () => setAberto(false), toastErro: false });
  const id = `culto-${c.id}`;
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-linha py-5 last:border-b">
      <div className="min-w-40 flex-1">
        <h3 className="text-cartao text-marrom">{c.nome}</h3>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-medium">
          <span className="inline-flex items-center gap-2">
            <Clock aria-hidden className="size-4 text-marrom" strokeWidth={2} />
            {nomeDiaSemana(c.diaSemana)}, {formatarHora(c.hora)}
          </span>
          {!c.ativo && <Selo tom="alerta">Fora da agenda</Selo>}
        </p>
      </div>
      <Botao
        variante="suave"
        tamanho="pequeno"
        icone={Pencil}
        onClick={() => {
          limparErros();
          setAberto(true);
        }}
      >
        Mudar<span className="sr-only"> {c.nome}</span>
      </Botao>
      <Modal
        aberto={aberto}
        aoFechar={() => setAberto(false)}
        travado={enviando}
        titulo={c.nome}
        texto="O app inteiro passa a mostrar o que você salvar aqui, com a próxima data já calculada."
        acoes={
          <Botao type="submit" form={id} carregando={enviando}>
            Salvar culto
          </Botao>
        }
      >
        <Formulario
          id={id}
          erros={campos}
          className="space-y-5"
          aoEnviar={async (d) => {
            const s = (k: string) => String(d.get(k) ?? "");
            const novo = { id: c.id, nome: s("nome"), diaSemana: Number(s("diaSemana")), hora: s("hora"), duracaoMin: Number(s("duracaoMin")), resumo: s("resumo"), descricao: s("descricao"), paraQuem: s("paraQuem"), ativo: d.get("ativo") === "on" };
            if (c.ativo && !novo.ativo && !(await confirmar({ titulo: `Tirar o ${c.nome} da agenda?`, texto: "Ele some do app. As presenças e escalas das próximas datas são desmarcadas e cada pessoa é avisada.", confirmar: "Tirar da agenda", perigo: true }))) return;
            if (novo.ativo && novo.diaSemana !== c.diaSemana && !(await confirmar({ titulo: `Mudar para ${nomeDiaSemana(novo.diaSemana).toLowerCase()}?`, texto: "Quem já confirmou ou está na escala das próximas datas será desmarcado e avisado para confirmar de novo.", confirmar: "Mudar o dia" }))) return;
            executar(novo);
          }}
        >
          <CampoTexto rotulo="Nome" nome="nome" maxLength={80} defaultValue={c.nome} erro={campos.nome} />
          <div className="grid gap-5 sm:grid-cols-3">
            <CampoSelecao rotulo="Dia" nome="diaSemana" defaultValue={String(c.diaSemana)} opcoes={DIAS_SEMANA.map((n, i) => ({ valor: String(i), rotulo: n }))} erro={campos.diaSemana} />
            <CampoTexto rotulo="Começa às" nome="hora" type="time" defaultValue={c.hora} erro={campos.hora} />
            <CampoTexto rotulo="Dura (minutos)" nome="duracaoMin" type="number" inputMode="numeric" min={20} max={360} defaultValue={c.duracaoMin} erro={campos.duracaoMin} />
          </div>
          <CampoTexto rotulo="Em uma frase" nome="resumo" opcional maxLength={200} defaultValue={c.resumo} erro={campos.resumo} />
          <CampoArea rotulo="Como é este culto" nome="descricao" opcional rows={4} maxLength={1200} defaultValue={c.descricao} erro={campos.descricao} />
          <CampoArea rotulo="Para quem é" nome="paraQuem" opcional rows={2} maxLength={300} defaultValue={c.paraQuem} erro={campos.paraQuem} />
          <CampoMarcacao rotulo="Está na agenda" nome="ativo" defaultChecked={c.ativo} ajuda="Desmarque em férias ou quando o culto deixar de acontecer." />
          <ErroGeral erro={erro} campos={campos} />
        </Formulario>
      </Modal>
    </li>
  );
}

export function RemoverExemplos({ n, souDemo }: { n: ContagemExemplos; souDemo: boolean }) {
  const [aberto, setAberto] = useState(false);
  const [ciente, setCiente] = useState(false);
  const { executar, enviando, erro } = useAcao(acaoRemoverExemplos, { aoSucesso: () => setAberto(false), toastErro: false });
  const outrasDemo = n.contasDemo - (souDemo ? 1 : 0);
  return (
    <>
      <Botao
        variante="perigo"
        icone={Trash2}
        onClick={() => {
          setCiente(false);
          setAberto(true);
        }}
      >
        Remover conteúdo de exemplo
      </Botao>
      <Modal
        aberto={aberto}
        aoFechar={() => setAberto(false)}
        travado={enviando}
        titulo="Limpar os exemplos?"
        texto="O app fica só com o que é da família Arca."
        acoes={
          <>
            <Botao variante="contorno" disabled={enviando} onClick={() => setAberto(false)}>
              Agora não
            </Botao>
            <Botao type="submit" form="limpar-exemplos" variante="perigo" disabled={!ciente || enviando} carregando={enviando}>
              Remover para sempre
            </Botao>
          </>
        }
      >
        <Formulario id="limpar-exemplos" aoEnviar={(d) => executar({ incluirContasDemo: d.get("contas") === "on" })}>
          <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <div>
              <p className="font-bold text-alerta">Vai embora</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[0.9375rem]">
                <li>{plural(n.avisos, "aviso", "avisos")} de exemplo</li>
                <li>{plural(n.testemunhos, "testemunho fictício", "testemunhos fictícios")}</li>
                <li>{plural(n.pedidos, "pedido de oração", "pedidos de oração")} de exemplo</li>
                <li>{plural(n.pessoas, "pessoa fictícia", "pessoas fictícias")}, com presenças, escalas e inscrições</li>
                <li>As tarefas de exemplo</li>
              </ul>
            </div>
            <div>
              <p className="font-bold text-marrom">Continua aqui</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[0.9375rem]">
                <li>As contas de pessoas reais e tudo o que elas fizeram</li>
                <li>Os cultos, os ministérios e estas configurações</li>
                <li>O que a liderança já escreveu ou editou</li>
              </ul>
            </div>
          </div>
          <div className="mt-5 border-t border-linha pt-4">
            {outrasDemo > 0 && <CampoMarcacao rotulo="Apagar também as contas de demonstração" nome="contas" ajuda={`${plural(outrasDemo, "conta termina", "contas terminam")} em @igrejaarca.exemplo. A senha delas é pública: apague antes de abrir o app para a igreja.${souDemo ? " A que você está usando agora fica." : ""}`} />}
            <CampoMarcacao rotulo={<strong>Entendi que não dá para desfazer</strong>} nome="ciente" checked={ciente} onChange={(e) => setCiente(e.target.checked)} />
          </div>
          <ErroGeral erro={erro} />
        </Formulario>
      </Modal>
    </>
  );
}
