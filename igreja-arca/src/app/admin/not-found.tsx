import { Desencontro } from "@/components/shell/Desencontro";
import { LinkBotao } from "@/components/ui/Botao";

export default function NaoEncontrada() {
  return <Desencontro foto="igreja" titulo="Não encontramos isto no painel" texto="Pode ter sido apagado por outra pessoa da liderança. Volte para o começo e siga por outro caminho." acoes={<LinkBotao href="/admin">Voltar para Hoje</LinkBotao>} />;
}
