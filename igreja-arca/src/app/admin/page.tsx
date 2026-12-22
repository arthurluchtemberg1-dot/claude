import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { LinkBotao } from "@/components/ui/Botao";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Painel da liderança", robots: { index: false } };

export default async function Painel() {
  await exigirPapelNaPagina("admin", "/admin");
  return <CabecalhoPagina forma="simples" titulo="Painel da liderança" texto="Os números e as tarefas da casa ficam aqui." acoes={<LinkBotao href="/">Voltar ao app</LinkBotao>} />;
}
