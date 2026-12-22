"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Botao } from "@/components/ui/Botao";
import { CampoSenha, CampoTexto, MensagemErro } from "@/components/ui/Campo";
import { Formulario } from "@/components/ui/Formulario";
import { useAcao } from "@/components/ui/useAcao";
import { acaoEntrar } from "@/server/acoes/conta";

export function FormularioEntrar({ destino }: { destino: string }) {
  const router = useRouter();
  const { executar, enviando, erro, campos } = useAcao(acaoEntrar, { toastErro: false, aoSucesso: () => router.replace(destino) });
  const geral = erro && Object.keys(campos).length === 0 ? erro : null;

  return (
    <Formulario erros={campos} className="space-y-5" aoEnviar={(d) => executar({ email: String(d.get("email")), senha: String(d.get("senha")) })}>
      <CampoTexto rotulo="E-mail" nome="email" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required erro={campos.email} />
      <div>
        <CampoSenha rotulo="Senha" nome="senha" autoComplete="current-password" required erro={campos.senha} />
        <Link href="/recuperar-senha" className="mt-1.5 inline-flex min-h-11 items-center font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-4">
          Esqueci a minha senha
        </Link>
      </div>
      <div role="alert">
        <MensagemErro>{geral}</MensagemErro>
      </div>
      <Botao type="submit" tamanho="grande" largo carregando={enviando}>
        {enviando ? "Entrando..." : "Entrar"}
      </Botao>
    </Formulario>
  );
}
