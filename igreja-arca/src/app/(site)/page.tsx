import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { LinkBotao } from "@/components/ui/Botao";
import { ContagemRegressiva } from "@/components/ui/ContagemRegressiva";
import { Manuscrita } from "@/components/ui/Texto";
import { formatarDataLonga, formatarHora } from "@/lib/tempo";
import { proximoCulto } from "@/server/cultos";
import { atorAtual } from "@/server/sessao";

/** PROVISÓRIO: a tela de início definitiva substitui este arquivo. */
export default async function Inicio() {
  const agora = new Date();
  const proximo = await proximoCulto(await atorAtual(), agora);
  return (
    <CabecalhoPagina
      forma="imersivo"
      foto="hero"
      titulo={
        <>
          Arca é casa, Arca é <Manuscrita>família</Manuscrita>
        </>
      }
      texto="Um lugar para pertencer."
      acoes={
        <>
          <LinkBotao href="/cultos" variante="claro" tamanho="grande">
            Confirmar presença
          </LinkBotao>
          <LinkBotao href="/primeira-vez" variante="contorno" tamanho="grande">
            É minha primeira vez
          </LinkBotao>
        </>
      }
    >
      {proximo && (
        <div>
          <p className="mb-4 font-semibold">
            {proximo.nome}, {formatarDataLonga(proximo.proxima.data)}, às {formatarHora(proximo.hora)}
          </p>
          <ContagemRegressiva alvo={proximo.proxima.inicio} fim={proximo.proxima.fim} agora={agora} />
        </div>
      )}
    </CabecalhoPagina>
  );
}
