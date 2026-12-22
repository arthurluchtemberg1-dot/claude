import { CabecalhoPagina, type CabecalhoPaginaProps } from "@/components/ui/CabecalhoPagina";
import { LinkBotao } from "@/components/ui/Botao";

/** PROVISÓRIO: apague este arquivo quando todas as rotas tiverem a tela definitiva. */
export function Provisoria(p: CabecalhoPaginaProps) {
  const escuro = p.forma === "imersivo" || p.forma === "soleira";
  return (
    <CabecalhoPagina
      {...p}
      acoes={
        p.acoes ?? (
          <LinkBotao href="/" variante={escuro ? "claro" : "primario"}>
            Voltar ao início
          </LinkBotao>
        )
      }
    />
  );
}
