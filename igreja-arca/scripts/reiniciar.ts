import fs from "node:fs";
import { descreverBanco, rodar } from "./ambiente";
import { abrirBanco, migrar, pastaDados } from "@/lib/db";
import { semearBase, semearDemo } from "@/lib/db/seed";

/** Tabelas do app. Nunca apagamos o schema inteiro: o banco pode ter outras coisas. */
const TABELAS =
  "notificacoes, tarefas, trilha_passos, solicitacoes_pastorais, escalas, candidaturas, ministerio_membros, ministerios, testemunho_glorias, testemunhos, comentarios_oracao, oracoes, pedidos_oracao, aviso_interesses, avisos, presencas, cultos, fotos, redefinicoes_senha, tentativas_login, sessoes, usuarios, configuracoes, migracoes";

rodar(async () => {
  const comPostgres = !!process.env.DATABASE_URL?.trim();
  if (comPostgres && !process.argv.includes("--confirmo")) {
    throw new Error(`Isto APAGA todos os dados do app em ${descreverBanco()}.\nSe for isso mesmo, rode: npm run db:reset -- --confirmo`);
  }
  if (!comPostgres) fs.rmSync(pastaDados(), { recursive: true, force: true });
  const banco = await abrirBanco();
  if (comPostgres) await banco.exec(`drop table if exists ${TABELAS} cascade`);
  await migrar(banco);
  await semearBase(banco);
  // Banco local volta com o conteúdo de exemplo; no Postgres, só se pedirem com --demo.
  const demo = !comPostgres || process.argv.includes("--demo");
  if (demo) await semearDemo(banco);
  await banco.fechar();
  console.log(`Pronto: ${descreverBanco()} recomeçou do zero${demo ? ", com o conteúdo de exemplo" : ""}.`);
});
