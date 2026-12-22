import { Provisoria } from "@/components/shell/Provisoria";
import { exigirLogin } from "@/server/sessao";

export const metadata = { title: "Notificações" };

export default async function Pagina() {
  await exigirLogin("/notificacoes");
  return <Provisoria forma="simples" titulo="Notificações" texto="Os recados para você aparecem aqui." />;
}
