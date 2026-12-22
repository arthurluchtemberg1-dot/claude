import { LinkBotao } from "@/components/ui/Botao";
import { Desencontro } from "./Desencontro";

export function TelaNaoEncontrada() {
  return (
    <Desencontro
      foto="igreja"
      titulo="Esta porta não abriu, mas a casa continua aberta"
      texto="O endereço mudou ou o que estava aqui já foi retirado. Vamos te levar de volta para perto da família."
      acoes={
        <>
          <LinkBotao href="/">Ir para o início</LinkBotao>
          <LinkBotao href="/cultos" variante="contorno">
            Ver os cultos
          </LinkBotao>
        </>
      }
    />
  );
}
