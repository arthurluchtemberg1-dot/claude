"use client";

import { useEffect } from "react";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { Desencontro } from "./Desencontro";

export function TelaErro({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Desencontro
      foto="comunhao"
      titulo="Algo não saiu como esperado"
      texto="Foi do nosso lado, não do seu. Espere um instante e tente de novo. Se continuar, volte ao início e siga por outro caminho."
      acoes={
        <>
          <Botao onClick={() => retry()}>Tentar de novo</Botao>
          <LinkBotao href="/" variante="contorno">
            Ir para o início
          </LinkBotao>
        </>
      }
    />
  );
}
