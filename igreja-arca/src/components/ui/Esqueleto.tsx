import { cx } from "./cx";
import { Recipiente } from "./Texto";

/** Bloco de carregamento. Dê tamanho por className: "h-6 w-40". */
export function Esqueleto({ className, arco }: { className?: string; arco?: boolean }) {
  return <span aria-hidden className={cx("block animate-pulsar bg-bege", arco ? "arco-baixo" : "rounded-xl", className)} />;
}

export function EsqueletoTexto({ linhas = 3, className }: { linhas?: number; className?: string }) {
  return (
    <span aria-hidden className={cx("block space-y-2.5", className)}>
      {Array.from({ length: linhas }, (_, i) => (
        <Esqueleto key={i} className={cx("h-4", i === linhas - 1 ? "w-3/5" : "w-full")} />
      ))}
    </span>
  );
}

export function EsqueletoCard({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cx("rounded-cartao bg-branco p-5 shadow-suave sm:p-7", className)}>
      <Esqueleto className="mb-5 h-7 w-2/3" />
      <EsqueletoTexto />
      <Esqueleto className="mt-6 h-12 w-40 rounded-full" />
    </div>
  );
}

/** Tela inteira. Use em loading.tsx. */
export function EsqueletoPagina({ cards = 3, mensagem = "Abrindo a porta da casa..." }: { cards?: number; mensagem?: string }) {
  return (
    <div data-esqueleto>
      <Recipiente className="py-10 sm:py-16">
        <p role="status" className="sr-only">
          {mensagem}
        </p>
        <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <Esqueleto className="h-12 w-4/5 sm:h-16" />
            <Esqueleto className="mt-3 h-12 w-3/5 sm:h-16" />
            <EsqueletoTexto linhas={2} className="mt-7 max-w-md" />
          </div>
          <Esqueleto arco className="h-52 lg:h-72" />
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: cards }, (_, i) => (
            <EsqueletoCard key={i} />
          ))}
        </div>
      </Recipiente>
    </div>
  );
}
