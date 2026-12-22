import { EsqueletoPagina } from "@/components/ui/Esqueleto";

/**
 * Vale para as telas dentro de (telas), que sempre existem. O que pode não existir (conteúdo com id e endereço
 * desconhecido) fica fora deste grupo: com um loading acima, a resposta sai com status 200 antes do "não encontrado".
 */
export default function Carregando() {
  return <EsqueletoPagina />;
}
