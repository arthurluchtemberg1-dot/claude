import { descreverBanco, rodar } from "./ambiente";
import { abrirBanco, migrar } from "@/lib/db";
import { CONTAS_DEMO, semearBase, semearDemo } from "@/lib/db/seed";

rodar(async () => {
  const banco = await abrirBanco();
  await migrar(banco);
  console.log(`Banco: ${descreverBanco()}`);
  console.log((await semearBase(banco)) ? "Cultos e ministérios criados." : "Cultos e ministérios já existiam. Nada mudou.");
  if (process.argv.includes("--demo")) {
    if (await semearDemo(banco)) {
      console.log("Conteúdo de exemplo e contas de demonstração criados:");
      for (const c of Object.values(CONTAS_DEMO)) console.log(`  ${c.papel}: ${c.email} / ${c.senha}`);
      console.log("Estas senhas são públicas. Não mantenha as contas demo em um app aberto ao público.");
      if (process.env.DATABASE_URL?.trim()) console.log("No app publicado, elas só entram com ARCA_PERMITIR_CONTAS_DEMO=1.");
    } else {
      console.log("O conteúdo de exemplo já foi carregado uma vez neste banco. Para recomeçar: npm run db:reset");
    }
  }
  await banco.fechar();
});
