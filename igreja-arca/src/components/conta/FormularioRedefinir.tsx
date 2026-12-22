"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { CampoSenha, MensagemErro } from "@/components/ui/Campo";
import { Formulario } from "@/components/ui/Formulario";
import { useAcao } from "@/components/ui/useAcao";
import { acaoRedefinirSenha } from "@/server/acoes/conta";

export function FormularioRedefinir({ token }: { token: string }) {
  const router = useRouter();
  const [diferentes, setDiferentes] = useState<Record<string, string>>({});
  const { executar, enviando, erro, campos } = useAcao(acaoRedefinirSenha, { toastErro: false, aoSucesso: () => router.replace("/entrar") });
  const erros = Object.keys(diferentes).length ? diferentes : campos;
  const geral = erro && !campos.senha ? erro : null;

  return (
    <Formulario
      erros={erros}
      className="space-y-5"
      aoEnviar={(d) => {
        const senha = String(d.get("senha"));
        if (senha !== String(d.get("repetir"))) return setDiferentes({ repetir: "As duas senhas precisam ser iguais." });
        setDiferentes({});
        executar({ token, senha });
      }}
    >
      <CampoSenha rotulo="Senha nova" nome="senha" autoComplete="new-password" required ajuda="Pelo menos 8 caracteres, com letras e números." erro={erros.senha} />
      <CampoSenha rotulo="Repita a senha" nome="repetir" autoComplete="new-password" required erro={erros.repetir} />
      <div role="alert">
        <MensagemErro>{geral}</MensagemErro>
      </div>
      {geral && (
        <LinkBotao href="/recuperar-senha" variante="contorno" tamanho="pequeno">
          Pedir um link novo
        </LinkBotao>
      )}
      <Botao type="submit" tamanho="grande" largo carregando={enviando}>
        {enviando ? "Guardando..." : "Guardar senha nova"}
      </Botao>
    </Formulario>
  );
}
