import { Area } from "@/components/admin/Pecas";
import { Esqueleto, EsqueletoTexto } from "@/components/ui/Esqueleto";

/**
 * Vale para as telas dentro de (telas), que sempre existem. O que pode não existir (conteúdo com id e endereço
 * desconhecido) fica fora deste grupo: com um loading acima, a resposta sai com status 200 antes do "não encontrado".
 */
export default function Carregando() {
  return (
    <div data-esqueleto>
      <Area className="pt-8 lg:pt-14">
        <p role="status" className="sr-only">
          Buscando as informações da casa...
        </p>
        <Esqueleto className="h-11 w-2/3 max-w-md" />
        <EsqueletoTexto linhas={2} className="mt-5 max-w-lg" />
        <div className="mt-10 space-y-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 border-t border-linha pt-5">
              <Esqueleto className="size-12 shrink-0 rounded-full!" />
              <EsqueletoTexto linhas={2} className="flex-1" />
            </div>
          ))}
        </div>
      </Area>
    </div>
  );
}
