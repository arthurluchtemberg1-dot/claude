import type { ReactNode } from "react";
import { FotoArco } from "@/components/ui/Foto";
import { Recipiente } from "@/components/ui/Texto";
import type { NomeFoto } from "@/lib/fotos";

/** Telas de erro e de página não encontrada. */
export function Desencontro({ titulo, texto, foto, acoes }: { titulo: ReactNode; texto: ReactNode; foto: NomeFoto; acoes: ReactNode }) {
  return (
    <Recipiente className="grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-[auto_1fr] lg:gap-20">
      <FotoArco foto={foto} proporcao="3/4" decorativa tamanhos="20rem" classeCaixa="w-44 sm:w-60 lg:w-80" />
      <div className="max-w-xl">
        <h1 className="text-titulo text-marrom">{titulo}</h1>
        <p className="mt-4 text-guia text-suave">{texto}</p>
        <div className="mt-8 flex flex-wrap gap-3">{acoes}</div>
      </div>
    </Recipiente>
  );
}
