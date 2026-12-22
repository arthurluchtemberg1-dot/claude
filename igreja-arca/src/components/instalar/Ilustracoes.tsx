import { ArrowLeft, ArrowRight, BookOpen, Copy, Ellipsis, EllipsisVertical, House, Lock, MonitorDown, Plus, RotateCw, Share, Square, SquarePlus, Star } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/components/ui/cx";

/** Desenhos dos passos: pedaços da tela do celular, com o ponto de toque marcado em dourado. */
function Aparelho({ parte, children }: { parte: "topo" | "base" | "meio"; children: ReactNode }) {
  return (
    <div aria-hidden className="relative h-60 select-none overflow-hidden rounded-cartao bg-bege text-[13px] leading-tight text-profundo">
      <div
        className={cx(
          "absolute inset-x-[11%] flex flex-col overflow-hidden border-[5px] border-profundo bg-creme",
          parte === "topo" && "-bottom-3 top-7 rounded-t-[2rem] border-b-0",
          parte === "base" && "-top-3 bottom-7 justify-end rounded-b-[2rem] border-t-0",
          parte === "meio" && "-inset-y-3 justify-center border-y-0",
        )}
      >
        {children}
      </div>
    </div>
  );
}

function Toque({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cx("relative inline-flex", className)}>
      <span className="absolute -inset-2 animate-pulsar rounded-full border-[2.5px] border-dourado bg-dourado/20" />
      <span className="relative">{children}</span>
    </span>
  );
}

function IconeApp({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- ícone do app
  return <img src="/icons/icon-192.png" alt="" width={64} height={64} loading="lazy" className={cx("rounded-2xl", className)} />;
}

const BARRA = "flex items-center justify-between border-bege bg-branco px-5 py-4 text-marrom";
const LINHA = "flex items-center justify-between gap-2 px-4 py-3";

export function IphoneCompartilhar() {
  return (
    <Aparelho parte="base">
      <div className="mx-auto mb-5 flex w-24 flex-col items-center text-center">
        <IconeApp className="size-12" />
        <span className="mt-2 font-semibold">Igreja Arca</span>
      </div>
      <div className={cx(BARRA, "border-t-[1.5px] pb-6")}>
        <ArrowLeft className="size-5" strokeWidth={1.8} />
        <ArrowRight className="size-5 opacity-40" strokeWidth={1.8} />
        <Toque>
          <Share className="size-6" strokeWidth={2} />
        </Toque>
        <BookOpen className="size-5" strokeWidth={1.8} />
        <Ellipsis className="size-5" strokeWidth={1.8} />
      </div>
    </Aparelho>
  );
}

export function IphoneAdicionar() {
  return (
    <Aparelho parte="meio">
      <div className="mx-3 divide-y divide-bege rounded-2xl bg-branco">
        <div className={cx(LINHA, "opacity-50")}>
          Copiar <Copy className="size-4.5" strokeWidth={1.8} />
        </div>
        <div className={cx(LINHA, "opacity-50")}>
          Adicionar aos Favoritos <Star className="size-4.5" strokeWidth={1.8} />
        </div>
        <div className={cx(LINHA, "relative font-bold")}>
          <span className="absolute -inset-x-1.5 -inset-y-0.5 animate-pulsar rounded-2xl border-[2.5px] border-dourado bg-dourado/15" />
          <span className="relative">Adicionar à Tela de Início</span> <SquarePlus className="relative size-5 shrink-0" strokeWidth={2} />
        </div>
      </div>
    </Aparelho>
  );
}

export function IphoneConfirmar() {
  return (
    <Aparelho parte="topo">
      <div className="flex items-center justify-between px-4 pb-4 pt-6">
        <span className="opacity-60">Cancelar</span>
        <Toque>
          <span className="font-bold">Adicionar</span>
        </Toque>
      </div>
      <div className="mx-3 flex items-center gap-3 rounded-2xl bg-branco p-3">
        <IconeApp className="size-12" />
        <span className="flex-1 border-b-[1.5px] border-bege pb-1.5 text-base font-semibold">Arca</span>
      </div>
    </Aparelho>
  );
}

export function TelaInicial() {
  return (
    <Aparelho parte="meio">
      <div className="grid grid-cols-3 justify-items-center gap-x-4 gap-y-5 px-5">
        {[0, 1, 2, 3].map((n) => (
          <span key={n} className="size-13 rounded-2xl bg-bege" />
        ))}
        <span className="flex flex-col items-center gap-1 font-semibold">
          <Toque>
            <IconeApp className="size-13" />
          </Toque>
          <span className="mt-1.5">Arca</span>
        </span>
        <span className="size-13 rounded-2xl bg-bege" />
      </div>
    </Aparelho>
  );
}

export function AndroidMenu() {
  return (
    <Aparelho parte="topo">
      <div className={cx(BARRA, "gap-3 border-b-[1.5px] px-4 pt-6")}>
        <House className="size-5 shrink-0" strokeWidth={1.8} />
        <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-creme px-3 py-1.5">
          <Lock className="size-3.5 shrink-0" strokeWidth={2} />
          <span className="truncate">Igreja Arca</span>
        </span>
        <Square className="size-4.5 shrink-0" strokeWidth={1.8} />
        <Toque>
          <EllipsisVertical className="size-5" strokeWidth={2.2} />
        </Toque>
      </div>
      <IconeApp className="mx-auto mt-6 size-12" />
    </Aparelho>
  );
}

export function AndroidInstalar() {
  return (
    <Aparelho parte="meio">
      <div className="ml-10 mr-3 divide-y divide-bege rounded-2xl bg-branco">
        <div className={cx(LINHA, "justify-start opacity-50")}>
          <Plus className="size-4.5" strokeWidth={1.8} /> Nova guia
        </div>
        <div className={cx(LINHA, "justify-start opacity-50")}>
          <Star className="size-4.5" strokeWidth={1.8} /> Favoritos
        </div>
        <div className={cx(LINHA, "relative justify-start font-bold")}>
          <span className="absolute -inset-x-1.5 -inset-y-0.5 animate-pulsar rounded-2xl border-[2.5px] border-dourado bg-dourado/15" />
          <MonitorDown className="relative size-5 shrink-0" strokeWidth={2} /> <span className="relative">Adicionar à tela inicial</span>
        </div>
      </div>
    </Aparelho>
  );
}

export function AndroidConfirmar() {
  return (
    <Aparelho parte="meio">
      <div className="mx-3 rounded-2xl bg-branco p-4">
        <p className="text-base font-semibold">Instalar app</p>
        <div className="mt-3 flex items-center gap-3">
          <IconeApp className="size-11" />
          <span className="font-semibold">Igreja Arca</span>
        </div>
        <div className="mt-4 flex justify-end gap-6 pr-1">
          <span className="opacity-60">Cancelar</span>
          <Toque>
            <span className="font-bold">Instalar</span>
          </Toque>
        </div>
      </div>
    </Aparelho>
  );
}

export function ComputadorBarra() {
  return (
    <div aria-hidden className="relative h-60 select-none overflow-hidden rounded-cartao bg-bege text-[13px] text-profundo">
      <div className="absolute -bottom-3 left-[7%] right-[-12%] top-10 rounded-tl-2xl border-[5px] border-r-0 border-profundo bg-creme">
        <div className="flex items-center gap-3 border-b-[1.5px] border-bege bg-branco px-4 py-3 text-marrom">
          <ArrowLeft className="size-4.5" strokeWidth={1.8} />
          <RotateCw className="size-4" strokeWidth={1.8} />
          <span className="flex flex-1 items-center gap-1.5 rounded-full bg-creme py-1.5 pl-3 pr-4">
            <Lock className="size-3.5" strokeWidth={2} /> Igreja Arca
            <Toque className="ml-auto mr-[12%]">
              <MonitorDown className="size-5" strokeWidth={2} />
            </Toque>
          </span>
        </div>
        <IconeApp className="ml-[36%] mt-8 size-14" />
      </div>
    </div>
  );
}
