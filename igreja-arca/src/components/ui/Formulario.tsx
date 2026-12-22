"use client";

import { useEffect, useRef, type ComponentProps } from "react";

export interface FormularioProps extends Omit<ComponentProps<"form">, "onSubmit" | "action" | "method"> {
  /** Recebe o FormData; os valores digitados continuam na tela se der erro. */
  aoEnviar: (dados: FormData, formulario: HTMLFormElement) => void;
  /** `campos` do useAcao: quando chegam erros, o foco vai para o primeiro campo com problema. */
  erros?: Record<string, string>;
}

/** <form> com envio por ação do servidor, sem perder o que foi digitado. method=post evita dados na URL. */
export function Formulario({ aoEnviar, erros, children, ...resto }: FormularioProps) {
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!erros || Object.keys(erros).length === 0) return;
    const alvo = [...(ref.current?.elements ?? [])].find((e): e is HTMLInputElement => "name" in e && (e as HTMLInputElement).name in erros && !(e as HTMLInputElement).disabled);
    alvo?.focus();
  }, [erros]);

  return (
    <form
      ref={ref}
      method="post"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        aoEnviar(new FormData(e.currentTarget), e.currentTarget);
      }}
      {...resto}
    >
      {children}
    </form>
  );
}
