import Link from "next/link";
import { cx } from "@/components/ui/cx";
import { linkConta } from "./motivos";

/** Os dois caminhos lado a lado, antes do formulário: quem chega sem conta não precisa procurar. */
export function EscolhaConta({ atual, voltar, motivo }: { atual: "/entrar" | "/cadastro"; voltar: string | null; motivo?: string }) {
  return (
    <nav aria-label="Entrar ou criar conta" className="grid grid-cols-2 gap-1 rounded-full bg-bege p-1 fonte-maior:max-sm:rounded-[1.75rem]">
      {(
        [
          ["/entrar", "Já tenho conta"],
          ["/cadastro", "Criar minha conta"],
        ] as const
      ).map(([pagina, rotulo]) => (
        <Link
          key={pagina}
          href={linkConta(pagina, voltar, motivo)}
          aria-current={pagina === atual ? "page" : undefined}
          className={cx("flex min-h-12 items-center justify-center rounded-full px-2 text-center font-semibold leading-tight tracking-[-0.01em] transition-colors", pagina === atual ? "bg-marrom text-creme" : "text-profundo hover:bg-areia")}
        >
          {rotulo}
        </Link>
      ))}
    </nav>
  );
}
