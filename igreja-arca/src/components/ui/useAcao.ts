"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import type { Resultado } from "@/lib/dominio";
import { useToast } from "./Toast";

export interface OpcoesAcao<T> {
  /** Recebe os dados quando deu certo. */
  aoSucesso?: (dados: T, mensagem?: string) => void;
  aoErro?: (erro: string, campos: Record<string, string>) => void;
  /** Texto do toast de sucesso; false não mostra. Padrão: `mensagem` do servidor. */
  mensagem?: string | false;
  /** false: o erro geral só fica em `erro`, sem toast. Erros por campo nunca viram toast. */
  toastErro?: boolean;
}

const SEM_CONEXAO = "Não conseguimos falar com a Arca agora. Confira a sua internet e tente de novo.";

/**
 * Chama uma ação do servidor e cuida do resto: enviando, erros por campo, toast,
 * sessão expirada (vai para /entrar e volta) e queda de internet.
 */
export function useAcao<E, T>(acao: (entrada: E) => Promise<Resultado<T>>, opcoes: OpcoesAcao<T> = {}) {
  const [enviando, iniciar] = useTransition();
  const [erro, setErro] = useState<string | null>(null);
  const [campos, setCampos] = useState<Record<string, string>>({});
  const toast = useToast();
  const router = useRouter();
  const caminho = usePathname();

  const executar = (entrada: E) => {
    setErro(null);
    setCampos({});
    iniciar(async () => {
      let r: Resultado<T>;
      try {
        r = await acao(entrada);
      } catch {
        r = { ok: false, erro: SEM_CONEXAO, codigo: "interno" };
      }
      if (r.ok) {
        const texto = opcoes.mensagem === false ? null : (opcoes.mensagem ?? r.mensagem);
        if (texto) toast.sucesso(texto);
        opcoes.aoSucesso?.(r.dados, r.mensagem);
        return;
      }
      if (r.codigo === "nao_autenticado") {
        toast.erro(r.erro);
        router.push(`/entrar?voltar=${encodeURIComponent(caminho + window.location.search)}`);
        return;
      }
      const porCampo = r.campos ?? {};
      iniciar(() => {
        setErro(r.erro);
        setCampos(porCampo);
      });
      if (opcoes.toastErro !== false && Object.keys(porCampo).length === 0) toast.erro(r.erro);
      opcoes.aoErro?.(r.erro, porCampo);
    });
  };

  const limparErros = useCallback(() => {
    setErro(null);
    setCampos({});
  }, []);
  return { executar, enviando, erro, campos, limparErros };
}
