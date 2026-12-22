import type { ReactNode } from "react";
import { cx } from "./cx";

/** Detalhe emocional em letra manuscrita. No máximo UM por tela, dentro de um título. */
export function Manuscrita({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("manuscrita", className)}>{children}</span>;
}

/** Largura e margens padrão do conteúdo. */
export function Recipiente({ children, className, estreito }: { children: ReactNode; className?: string; /** Coluna de leitura (~720px). */ estreito?: boolean }) {
  return <div className={cx("recipiente", estreito && "max-w-[50rem]!", className)}>{children}</div>;
}

export interface SecaoProps {
  titulo?: ReactNode;
  texto?: ReactNode;
  /** Link ou botão ao lado do título. */
  acao?: ReactNode;
  tom?: "creme" | "bege" | "escuro";
  /** Topo da faixa em arco abatido (para tons bege e escuro). */
  arco?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}

/** Faixa de página com título, texto e ação opcionais. */
export function Secao({ titulo, texto, acao, tom = "creme", arco, id, className, children }: SecaoProps) {
  const idTitulo = titulo && id ? `${id}-titulo` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={idTitulo}
      className={cx("py-14 sm:py-20 lg:py-24", tom === "bege" && "bg-bege", tom === "escuro" && "tom-escuro bg-profundo", arco && "arco-baixo-reto pt-20! sm:pt-28! lg:pt-36!", className)}
    >
      <Recipiente>
        {(titulo || acao) && (
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 sm:mb-11">
            <div className="max-w-2xl">
              {titulo && (
                <h2 id={idTitulo} className={cx("text-titulo", tom !== "escuro" && "text-marrom")}>
                  {titulo}
                </h2>
              )}
              {texto && <p className="mt-3.5 text-guia text-suave">{texto}</p>}
            </div>
            {acao}
          </div>
        )}
        {children}
      </Recipiente>
    </section>
  );
}
