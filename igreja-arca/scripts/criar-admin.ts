import { createInterface } from "node:readline/promises";
import { descreverBanco, rodar } from "./ambiente";
import { abrirBanco, migrar, novoId } from "@/lib/db";
import { semearBase } from "@/lib/db/seed";
import { hashSenha, invalidarLinks, SUFIXO_DEMO } from "@/server/auth";
import { ErroApp, v } from "@/server/erros";
import { esquecerTentativas } from "@/server/limites";
import { z } from "zod";

/**
 * Cria (ou promove) o administrador real da casa:
 *   npm run admin:criar -- --nome "Nome Completo" --email voce@dominio.com [--desativar-demo]
 * A senha vem de ADMIN_SENHA ou é perguntada no terminal (não use como argumento: ficaria no histórico).
 */
function arg(nome: string): string | undefined {
  const i = process.argv.indexOf(`--${nome}`);
  return i > 0 ? process.argv[i + 1] : undefined;
}

rodar(async () => {
  let nome = arg("nome") ?? process.env.ADMIN_NOME;
  let email = arg("email") ?? process.env.ADMIN_EMAIL;
  let senha = process.env.ADMIN_SENHA;
  if (!nome || !email || !senha) {
    if (!process.stdin.isTTY) throw new Error("Informe --nome, --email e a variável ADMIN_SENHA.");
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    nome ??= await rl.question("Nome completo: ");
    email ??= await rl.question("E-mail: ");
    senha ??= await rl.question("Senha (mínimo 8, com letras e números; ela aparece enquanto você digita): ");
    rl.close();
  }
  const r = z.object({ nome: z.string().trim().min(3, "Informe o nome completo."), email: v.email, senha: v.senha }).safeParse({ nome, email, senha });
  if (!r.success) throw new ErroApp("invalido", r.error.issues.map((i) => i.message).join("\n"));
  const d = r.data;
  if (d.email.endsWith(SUFIXO_DEMO)) throw new Error(`Use um e-mail de verdade: os que terminam em ${SUFIXO_DEMO} são de demonstração e não entram no app publicado.`);

  const banco = await abrirBanco();
  await migrar(banco);
  await semearBase(banco);
  const hash = await hashSenha(d.senha);
  await banco.tx(async (e) => {
    const existe = (await e.q<{ id: string }>("select id from usuarios where email = $1", [d.email]))[0];
    if (existe) {
      await e.q("update usuarios set nome = $2, senha_hash = $3, papel = 'admin', ativo = true, exemplo = false, atualizado_em = now() where id = $1", [existe.id, d.nome, hash]);
      await e.q("delete from sessoes where usuario_id = $1", [existe.id]);
      await invalidarLinks(e, existe.id);
      await esquecerTentativas(e, d.email, existe.id);
    } else {
      await e.q("insert into usuarios (id, nome, email, senha_hash, papel, ja_membro, consentimento_em) values ($1,$2,$3,$4,'admin',true,now())", [novoId(), d.nome, d.email, hash]);
    }
    console.log(`${existe ? "Conta promovida" : "Conta criada"}: ${d.email} agora é administrador em ${descreverBanco()}.`);
    if (process.argv.includes("--desativar-demo")) {
      const demo = await e.q("update usuarios set ativo = false where email like $1 and email <> $2 returning id", [`%${SUFIXO_DEMO}`, d.email]);
      await e.q("delete from sessoes where usuario_id in (select id from usuarios where not ativo)");
      console.log(`Contas de demonstração desativadas: ${demo.length}.`);
    }
  });
  const demoAtivas = await banco.q("select 1 from usuarios where ativo and email like $1 and email <> $2", [`%${SUFIXO_DEMO}`, d.email]);
  if (demoAtivas.length) console.log("Atenção: ainda há contas de demonstração ativas, com senha pública. Rode de novo com --desativar-demo.");
  await banco.fechar();
});
