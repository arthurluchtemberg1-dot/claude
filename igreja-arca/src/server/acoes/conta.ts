"use server";

import { after } from "next/server";
import { primeiroNome, type Papel, type Resultado } from "@/lib/dominio";
import { executar } from "../acao";
import { alterarSenha, cadastrar, encerrarSessao, entrar, pedirRedefinicao, redefinirSenha, type EntradaCadastro } from "../auth";
import { excluirMinhaConta } from "../perfil";
import { apagarSessao, contextoRequisicao, gravarSessao, tokenDaSessao, urlPublicaConfigurada } from "../sessao";

export async function acaoEntrar(entrada: { email: string; senha: string }): Promise<Resultado<{ nome: string; papel: Papel }>> {
  return executar(
    async () => {
      const { ator, token } = await entrar(entrada, await contextoRequisicao());
      await gravarSessao(token);
      return { nome: ator.nome, papel: ator.papel };
    },
    (d) => `Que bom te ver de novo, ${primeiroNome(d.nome)}.`,
  );
}

export async function acaoCadastrar(entrada: EntradaCadastro): Promise<Resultado<{ nome: string; papel: Papel }>> {
  return executar(
    async () => {
      const { ator, token } = await cadastrar(entrada, await contextoRequisicao());
      await gravarSessao(token);
      return { nome: ator.nome, papel: ator.papel };
    },
    (d) => `Que bom te ver aqui, ${primeiroNome(d.nome)}. Você faz parte desta casa.`,
  );
}

export async function acaoSair(): Promise<Resultado> {
  return executar(async () => {
    await encerrarSessao(await tokenDaSessao());
    await apagarSessao();
    return undefined;
  }, "Até logo. A porta fica aberta pra você.");
}

export async function acaoPedirRedefinicao(entrada: { email: string }): Promise<Resultado> {
  return executar(
    async () => {
      const base = urlPublicaConfigurada() ?? (process.env.NODE_ENV === "production" ? null : "http://localhost:3000");
      await pedirRedefinicao(entrada, await contextoRequisicao(), base, (tarefa) =>
        after(() => tarefa().catch((e) => console.error("[arca] falha ao processar redefinição de senha:", e))),
      );
      return undefined;
    },
    "Recebemos o seu pedido. Se este e-mail tiver uma conta na Arca, você vai receber o link por e-mail ou pelo WhatsApp da liderança.",
    { atualizar: false },
  );
}

export async function acaoRedefinirSenha(entrada: { token: string; senha: string }): Promise<Resultado> {
  return executar(async () => redefinirSenha(entrada).then(() => undefined), "Senha nova criada. Agora é só entrar.", { atualizar: false });
}

export async function acaoAlterarSenha(entrada: { senhaAtual: string; novaSenha: string }): Promise<Resultado> {
  return executar(
    async (eu) => alterarSenha(eu, entrada, await tokenDaSessao()).then(() => undefined),
    "Senha trocada. Os outros aparelhos foram desconectados.",
  );
}

export async function acaoExcluirConta(entrada: { senha: string; confirmacao: string }): Promise<Resultado> {
  return executar(async (eu) => {
    await excluirMinhaConta(eu, entrada);
    await apagarSessao();
    return undefined;
  }, "Sua conta e os seus dados foram apagados. A porta da casa continua aberta pra você.");
}
