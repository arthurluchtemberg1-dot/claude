import type { Metadata } from "next";
import { FormularioRedefinir } from "@/components/conta/FormularioRedefinir";
import { MolduraConta } from "@/components/conta/MolduraConta";
import { LinkBotao } from "@/components/ui/Botao";
import { tokenRedefinicaoValido } from "@/server/auth";

export const metadata: Metadata = { title: "Criar senha nova", robots: { index: false }, referrer: "no-referrer" };

export default async function PaginaRedefinir({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const bruto = (await searchParams).token;
  const token = typeof bruto === "string" ? bruto : "";

  if (!(await tokenRedefinicaoValido(token))) {
    return (
      <MolduraConta foto="maosOracao" titulo="Este link não vale mais" texto="Ele já foi usado ou passou do prazo de uma hora. Peça outro, é rapidinho.">
        <div className="flex flex-wrap gap-3">
          <LinkBotao href="/recuperar-senha">Pedir um link novo</LinkBotao>
          <LinkBotao href="/entrar" variante="contorno">
            Ir para entrar
          </LinkBotao>
        </div>
      </MolduraConta>
    );
  }
  return (
    <MolduraConta foto="maosOracao" titulo="Escolha uma senha nova" texto="Depois disso, você entra de novo nos seus aparelhos com ela.">
      <FormularioRedefinir token={token} />
    </MolduraConta>
  );
}
