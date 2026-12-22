import { descreverBanco, rodar } from "./ambiente";
import { abrirBanco, migrar } from "@/lib/db";

rodar(async () => {
  const banco = await abrirBanco();
  await migrar(banco);
  await banco.fechar();
  console.log(`Esquema aplicado em: ${descreverBanco()}`);
});
