"use client";

import type { LucideIcon } from "lucide-react";
import { Check, CircleAlert, Eye, EyeOff } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "./cx";

interface Comum {
  rotulo: ReactNode;
  /** `name` do campo. Também é a chave em `campos` do Resultado do servidor. */
  nome: string;
  erro?: string | null;
  ajuda?: ReactNode;
  /** Mostra "(opcional)" ao lado do rótulo. */
  opcional?: boolean;
  className?: string;
}

const CLASSE_CAMPO =
  "block w-full rounded-campo border-[1.5px] bg-branco px-4 py-3 text-base text-preto placeholder:text-[#7a6350] transition-[border-color,box-shadow] hover:border-marrom focus:border-marrom focus:shadow-[0_0_0_4px_rgb(216_195_165/0.5)] focus-visible:outline-2 focus-visible:outline-offset-0 disabled:bg-bege/40";

export function MensagemErro({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-[0.9375rem] font-semibold leading-snug text-alerta">
      <CircleAlert aria-hidden className="mt-0.5 size-[1.125rem] shrink-0" />
      <span>{children}</span>
    </p>
  );
}

function descricao(id: string, erro?: string | null, ajuda?: ReactNode) {
  return [erro ? `${id}-erro` : null, ajuda ? `${id}-ajuda` : null].filter(Boolean).join(" ") || undefined;
}

function Moldura({ id, rotulo, erro, ajuda, opcional, className, children }: Omit<Comum, "nome"> & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold leading-snug">
        {rotulo}
        {opcional && <span className="font-normal text-suave"> (opcional)</span>}
      </label>
      {children}
      {ajuda && (
        <p id={`${id}-ajuda`} className="mt-1.5 text-[0.9375rem] leading-snug text-suave">
          {ajuda}
        </p>
      )}
      <MensagemErro id={`${id}-erro`}>{erro}</MensagemErro>
    </div>
  );
}

export type CampoTextoProps = Comum & Omit<ComponentProps<"input">, "name" | "className">;

export function CampoTexto({ rotulo, nome, erro, ajuda, opcional, className, id, ...resto }: CampoTextoProps) {
  const gerado = useId();
  const meu = id ?? gerado;
  return (
    <Moldura {...{ id: meu, rotulo, erro, ajuda, opcional, className }}>
      <input
        id={meu}
        name={nome}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao(meu, erro, ajuda)}
        className={cx(CLASSE_CAMPO, "min-h-13", erro ? "border-alerta" : "border-campo")}
        {...resto}
      />
    </Moldura>
  );
}

/** Senha com botão de mostrar/ocultar. */
export function CampoSenha({ rotulo, nome, erro, ajuda, opcional, className, id, ...resto }: Omit<CampoTextoProps, "type">) {
  const gerado = useId();
  const meu = id ?? gerado;
  const [visivel, setVisivel] = useState(false);
  const Olho = visivel ? EyeOff : Eye;
  return (
    <Moldura {...{ id: meu, rotulo, erro, ajuda, opcional, className }}>
      <div className="relative">
        <input
          id={meu}
          name={nome}
          type={visivel ? "text" : "password"}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricao(meu, erro, ajuda)}
          className={cx(CLASSE_CAMPO, "min-h-13 pr-14", erro ? "border-alerta" : "border-campo")}
          {...resto}
        />
        <button
          type="button"
          aria-pressed={visivel}
          aria-label="Mostrar senha"
          onClick={() => setVisivel((v) => !v)}
          className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-marrom hover:bg-bege"
        >
          <Olho aria-hidden className="size-5" />
        </button>
      </div>
    </Moldura>
  );
}

export type CampoAreaProps = Comum & Omit<ComponentProps<"textarea">, "name" | "className"> & { /** Mostra "120 de 500" (exige maxLength). */ contador?: boolean };

export function CampoArea({ rotulo, nome, erro, ajuda, opcional, className, id, contador, onChange, rows = 5, ...resto }: CampoAreaProps) {
  const gerado = useId();
  const meu = id ?? gerado;
  const [tamanho, setTamanho] = useState(String(resto.value ?? resto.defaultValue ?? "").length);
  return (
    <Moldura {...{ id: meu, rotulo, erro, ajuda, opcional, className }}>
      <textarea
        id={meu}
        name={nome}
        rows={rows}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao(meu, erro, ajuda)}
        className={cx(CLASSE_CAMPO, "resize-y leading-relaxed", erro ? "border-alerta" : "border-campo")}
        onChange={(e) => {
          setTamanho(e.target.value.length);
          onChange?.(e);
        }}
        {...resto}
      />
      {contador && resto.maxLength && (
        <p aria-hidden className="mt-1 text-right text-sm tabular-nums text-suave">
          {tamanho} de {resto.maxLength}
        </p>
      )}
    </Moldura>
  );
}

export interface Opcao {
  valor: string;
  rotulo: string;
  descricao?: string;
  icone?: LucideIcon;
  desativada?: boolean;
}

export type CampoSelecaoProps = Comum & Omit<ComponentProps<"select">, "name" | "className" | "children"> & { opcoes: readonly (string | Opcao)[]; /** Primeira linha, com valor vazio. */ vazio?: string };

export function CampoSelecao({ rotulo, nome, erro, ajuda, opcional, className, id, opcoes, vazio, ...resto }: CampoSelecaoProps) {
  const gerado = useId();
  const meu = id ?? gerado;
  return (
    <Moldura {...{ id: meu, rotulo, erro, ajuda, opcional, className }}>
      <select
        id={meu}
        name={nome}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao(meu, erro, ajuda)}
        className={cx(CLASSE_CAMPO, "selecao min-h-13", erro ? "border-alerta" : "border-campo")}
        {...resto}
      >
        {vazio !== undefined && <option value="">{vazio}</option>}
        {opcoes.map((o) => {
          const op = typeof o === "string" ? { valor: o, rotulo: o, desativada: false } : o;
          return (
            <option key={op.valor} value={op.valor} disabled={op.desativada}>
              {op.rotulo}
            </option>
          );
        })}
      </select>
    </Moldura>
  );
}

export type CampoMarcacaoProps = Comum & Omit<ComponentProps<"input">, "name" | "className" | "type">;

/** Caixa de marcação com a linha inteira tocável. O rótulo aceita links. */
export function CampoMarcacao({ rotulo, nome, erro, ajuda, className, id, opcional: _opcional, ...resto }: CampoMarcacaoProps) {
  const gerado = useId();
  const meu = id ?? gerado;
  return (
    <div className={className}>
      <label htmlFor={meu} className="flex min-h-11 items-start gap-3 py-1.5 leading-snug">
        <span className="relative mt-px flex size-6 shrink-0">
          <input
            id={meu}
            name={nome}
            type="checkbox"
            aria-invalid={erro ? true : undefined}
            aria-describedby={descricao(meu, erro, ajuda)}
            className={cx("peer size-6 appearance-none rounded-lg border-[1.5px] bg-branco transition-colors checked:border-marrom checked:bg-marrom", erro ? "border-alerta" : "border-campo")}
            {...resto}
          />
          <Check aria-hidden strokeWidth={3} className="pointer-events-none absolute inset-0 m-auto size-4 scale-50 text-creme opacity-0 transition-[opacity,transform] peer-checked:scale-100 peer-checked:opacity-100" />
        </span>
        <span>{rotulo}</span>
      </label>
      {ajuda && (
        <p id={`${meu}-ajuda`} className="ml-9 text-[0.9375rem] leading-snug text-suave">
          {ajuda}
        </p>
      )}
      <MensagemErro id={`${meu}-erro`}>{erro}</MensagemErro>
    </div>
  );
}

interface GrupoProps {
  legenda: ReactNode;
  nome: string;
  opcoes: readonly Opcao[];
  erro?: string | null;
  ajuda?: ReactNode;
  opcional?: boolean;
  className?: string;
  obrigatorio?: boolean;
}

function Conjunto({ id, legenda, erro, ajuda, opcional, className, papel, children }: Omit<GrupoProps, "nome" | "opcoes"> & { id: string; papel?: "radiogroup"; children: ReactNode }) {
  return (
    <fieldset role={papel} aria-describedby={descricao(id, erro, ajuda)} aria-invalid={papel && erro ? true : undefined} className={cx("min-w-0", className)}>
      <legend className="mb-2 font-semibold leading-snug">
        {legenda}
        {opcional && <span className="font-normal text-suave"> (opcional)</span>}
      </legend>
      {ajuda && (
        <p id={`${id}-ajuda`} className="-mt-1 mb-3 text-[0.9375rem] leading-snug text-suave">
          {ajuda}
        </p>
      )}
      {children}
      <MensagemErro id={`${id}-erro`}>{erro}</MensagemErro>
    </fieldset>
  );
}

const GRADE = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" } as const;

/** Escolha única em cartões. Controlado (valor/aoMudar) ou não (padrao). */
export function GrupoRadio({ opcoes, nome, valor, padrao, aoMudar, colunas = 1, compacto, obrigatorio, ...resto }: GrupoProps & { valor?: string; padrao?: string; aoMudar?: (valor: string) => void; colunas?: 1 | 2 | 3; /** Lado a lado já no celular quando cabem inteiras, para respostas curtas (Sim/Não). */ compacto?: boolean }) {
  const id = useId();
  return (
    <Conjunto id={id} papel="radiogroup" {...resto}>
      <div className={cx("gap-2.5", compacto ? "flex flex-wrap" : ["grid", GRADE[colunas]].join(" "))}>
        {opcoes.map((o) => (
          <label
            key={o.valor}
            className={cx(
              compacto && "flex-[1_1_auto]", // se as respostas não couberem lado a lado, cada uma ocupa a sua linha
              "group relative flex min-h-13 items-center gap-3 rounded-campo border-[1.5px] bg-branco px-4 py-3 leading-snug transition-colors",
              "hover:border-marrom has-checked:border-marrom has-checked:bg-bege/55 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-anel",
              "has-disabled:opacity-55",
              resto.erro ? "border-alerta" : "border-campo",
            )}
          >
            <input
              type="radio"
              name={nome}
              value={o.valor}
              required={obrigatorio}
              disabled={o.desativada}
              checked={valor === undefined ? undefined : valor === o.valor}
              defaultChecked={valor === undefined && padrao !== undefined ? padrao === o.valor : undefined}
              onChange={() => aoMudar?.(o.valor)}
              className="size-5 shrink-0 appearance-none rounded-full border-[1.5px] border-campo bg-branco outline-none transition-[border-width] checked:border-[6px] checked:border-marrom"
            />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{o.rotulo}</span>
              {o.descricao && <span className="mt-0.5 block text-[0.9375rem] text-suave">{o.descricao}</span>}
            </span>
            {o.icone && <o.icone aria-hidden className="size-5 shrink-0 text-marrom" strokeWidth={1.8} />}
          </label>
        ))}
      </div>
    </Conjunto>
  );
}

/** Várias escolhas em pílulas. Leia no envio com `formData.getAll(nome)`. */
export function GrupoMarcacao({ opcoes, nome, valores, padrao, aoMudar, obrigatorio: _obrigatorio, ...resto }: GrupoProps & { valores?: string[]; padrao?: string[]; aoMudar?: (valores: string[]) => void }) {
  const id = useId();
  return (
    <Conjunto id={id} {...resto}>
      <div className="flex flex-wrap gap-2.5">
        {opcoes.map((o) => (
          <label
            key={o.valor}
            className="flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-campo bg-branco px-4 py-2 text-[0.9375rem] font-semibold leading-tight transition-colors hover:border-marrom has-checked:border-marrom has-checked:bg-marrom has-checked:text-creme has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-anel"
          >
            <input
              type="checkbox"
              name={nome}
              value={o.valor}
              disabled={o.desativada}
              checked={valores ? valores.includes(o.valor) : undefined}
              defaultChecked={!valores && padrao ? padrao.includes(o.valor) : undefined}
              onChange={(e) => {
                if (valores) aoMudar?.(e.target.checked ? [...valores, o.valor] : valores.filter((x) => x !== o.valor));
              }}
              className="peer sr-only"
            />
            <Check aria-hidden strokeWidth={2.6} className="hidden size-4 shrink-0 peer-checked:block" />
            {o.rotulo}
          </label>
        ))}
      </div>
    </Conjunto>
  );
}
