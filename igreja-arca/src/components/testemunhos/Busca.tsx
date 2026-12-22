import { Search, X } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { cx } from "@/components/ui/cx";

/** Busca que fica no endereço da página: dá para voltar, recarregar e compartilhar. Funciona até sem JavaScript. */
export function Busca({ caminho, valor, guardar, linkLimpar, rotulo, exemplo, className }: { caminho: string; valor: string; /** Outros filtros que a busca deve manter. */ guardar?: Record<string, string | undefined>; linkLimpar: string; rotulo: string; exemplo: string; className?: string }) {
  return (
    <Form key={valor} action={caminho} scroll={false} role="search" className={cx("relative", className)}>
      {Object.entries(guardar ?? {}).map(([nome, v]) => v && <input key={nome} type="hidden" name={nome} value={v} />)}
      <label htmlFor="busca" className="sr-only">
        {rotulo}
      </label>
      <input
        id="busca"
        name="busca"
        type="text"
        inputMode="search"
        enterKeyHint="search"
        maxLength={80}
        defaultValue={valor}
        placeholder={exemplo}
        autoComplete="off"
        className={cx("block min-h-13 w-full rounded-full border-[1.5px] border-campo bg-branco pl-5 text-base text-preto placeholder:text-[#7a6350] hover:border-marrom focus:border-marrom", valor ? "pr-26" : "pr-14")}
      />
      {valor && (
        <Link href={linkLimpar} scroll={false} aria-label="Limpar busca" className="absolute right-13 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-marrom hover:bg-bege">
          <X aria-hidden className="size-5" />
        </Link>
      )}
      <button type="submit" aria-label="Buscar" className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-marrom text-creme transition-colors hover:bg-profundo">
        <Search aria-hidden className="size-5" />
      </button>
    </Form>
  );
}
