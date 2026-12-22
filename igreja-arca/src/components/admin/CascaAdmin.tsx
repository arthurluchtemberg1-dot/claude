"use client";

import { ArrowUpRight, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LogoSimbolo } from "@/components/marca/Logo";
import { ControleFonte } from "@/components/shell/Fonte";
import { useSair } from "@/components/shell/useSair";
import { cx } from "@/components/ui/cx";
import { Modal } from "@/components/ui/Modal";
import { GRUPOS, NA_BARRA, secaoAtiva, type Pendencias, type SecaoAdmin } from "./secoes";

function Conta({ n, className }: { n: number; className?: string }) {
  if (!n) return null;
  return (
    <span className={cx("flex h-6 min-w-6 items-center justify-center rounded-full bg-dourado px-1.5 text-[0.8125rem] font-bold leading-none tabular-nums text-preto", className)}>
      {n > 99 ? "99+" : n}
      <span className="sr-only"> esperando</span>
    </span>
  );
}

/** Coluna do computador. O item atual se abre para a página, como uma porta. */
function Coluna({ pendencias }: { pendencias: Pendencias }) {
  const caminho = usePathname();
  const { sair, saindo } = useSair();
  return (
    <aside className="tom-escuro fixed inset-y-0 left-0 z-40 hidden w-[17.5rem] flex-col bg-profundo pb-4 lg:flex">
      <Link href="/admin" className="mx-5 mt-6 flex [@media(max-height:60rem)]:mt-4 min-h-12 items-center gap-3 rounded-xl">
        <LogoSimbolo variante="clara" decorativa className="h-12 w-auto" />
        <span className="font-bold leading-tight tracking-[-0.02em]">
          Igreja Arca
          <span className="block text-[0.9375rem] font-medium text-suave">Painel da liderança</span>
        </span>
      </Link>
      <nav aria-label="Painel" className="mt-6 min-h-0 flex-1 overflow-y-auto pt-1 [@media(max-height:60rem)]:mt-3 pl-4">
        {GRUPOS.map((g) => (
          <div key={g.titulo} className="mb-4 [@media(max-height:60rem)]:mb-2">
            {g.titulo && <p className="mb-1 px-4 text-[0.875rem] text-suave">{g.titulo}</p>}
            <ul>
              {g.itens.map((i) => {
                const ativo = secaoAtiva(caminho, i.href);
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      aria-current={ativo ? "page" : undefined}
                      className={cx("flex min-h-11 [@media(max-height:60rem)]:min-h-10 items-center gap-3 rounded-l-full pl-4 pr-5 text-[0.9375rem] font-semibold transition-colors focus-visible:-outline-offset-3", ativo ? "bg-creme text-profundo focus-visible:outline-marrom" : "hover:bg-marrom")}
                    >
                      <i.icone aria-hidden className={cx("size-5 shrink-0", !ativo && "text-areia")} strokeWidth={1.8} />
                      <span className="flex-1">{i.rotulo}</span>
                      <Conta n={pendencias[i.href] ?? 0} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mx-3 shrink-0 border-t border-linha pt-3 text-[0.9375rem]">
        <Link href="/" className="flex min-h-11 [@media(max-height:60rem)]:min-h-10 items-center gap-3.5 rounded-campo px-3 font-semibold transition-colors hover:bg-marrom">
          <ArrowUpRight aria-hidden className="size-5 w-6" strokeWidth={1.8} />
          Ver o app da família
        </Link>
        <ControleFonte className="min-h-11! [@media(max-height:60rem)]:min-h-10!" />
        <button type="button" onClick={sair} disabled={saindo} className="flex min-h-11 [@media(max-height:60rem)]:min-h-10 w-full items-center gap-3.5 rounded-campo px-3 text-left font-semibold transition-colors hover:bg-marrom">
          <LogOut aria-hidden className="size-5 w-6" strokeWidth={1.8} />
          {saindo ? "Saindo..." : "Sair"}
        </button>
      </div>
    </aside>
  );
}

function ItemBarra({ item, ativo, pendencias }: { item: SecaoAdmin; ativo: boolean; pendencias: Pendencias }) {
  return (
    <Link href={item.href} aria-current={ativo ? "page" : undefined} className={cx(CLASSE_BARRA, !ativo && "text-areia")}>
      <span className={cx(CLASSE_ICONE, ativo && "bg-creme text-profundo")}>
        <item.icone aria-hidden className="size-[22px]" strokeWidth={1.8} />
        <Conta n={pendencias[item.href] ?? 0} className="absolute -right-2 -top-1 h-5! min-w-5! text-[11px]!" />
      </span>
      {item.curto ?? item.rotulo}
    </Link>
  );
}
const CLASSE_BARRA = "flex min-w-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[12px] font-semibold leading-tight tracking-[-0.01em]";
const CLASSE_ICONE = "relative flex h-8 w-12 items-end justify-center rounded-t-full rounded-b-lg pb-1 transition-colors duration-300";

function Celular({ pendencias }: { pendencias: Pendencias }) {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const { sair, saindo } = useSair();
  const fechar = () => setAberto(false);
  const itens = GRUPOS.flatMap((g) => g.itens);
  const naBarra = NA_BARRA.map((i) => i.href);
  const outros = itens.filter((i) => !naBarra.includes(i.href));
  const total = outros.reduce((s, i) => s + (pendencias[i.href] ?? 0), 0);
  const emOutro = outros.some((i) => secaoAtiva(caminho, i.href));

  return (
    <>
      <header className="tom-escuro fixed inset-x-0 top-0 z-40 flex h-(--altura-topo) items-center gap-3 bg-profundo px-[clamp(1rem,4vw,2rem)] lg:hidden">
        <Link href="/admin" className="flex min-h-11 items-center gap-2.5 rounded-xl font-bold tracking-[-0.02em]">
          <LogoSimbolo variante="clara" decorativa className="h-9 w-auto" />
          <span className="whitespace-nowrap">
            Painel<span className="fonte-maior:max-sm:sr-only"> da liderança</span>
          </span>
        </Link>
        <Link href="/" aria-label="Ver o app da família" className="ml-auto flex min-h-11 items-center gap-1 whitespace-nowrap rounded-full px-2 text-[0.9375rem] font-semibold underline decoration-dourado decoration-2 underline-offset-[6px]">
          Ver o app
        </Link>
      </header>
      <nav aria-label="Painel" className="tom-escuro barra-inferior fixed inset-x-0 bottom-0 z-40 bg-profundo pb-seguro lg:hidden">
        <div className="mx-auto flex h-(--altura-barra) max-w-xl items-stretch px-1">
          {NA_BARRA.map((i) => (
            <ItemBarra key={i.href} item={i} ativo={secaoAtiva(caminho, i.href)} pendencias={pendencias} />
          ))}
          <button type="button" aria-haspopup="dialog" onClick={() => setAberto(true)} className={cx(CLASSE_BARRA, !emOutro && "text-areia")}>
            <span className={cx(CLASSE_ICONE, emOutro && "bg-creme text-profundo")}>
              <Menu aria-hidden className="size-[22px]" strokeWidth={1.8} />
              <Conta n={total} className="absolute -right-2 -top-1 h-5! min-w-5! text-[11px]!" />
            </span>
            Mais
          </button>
        </div>
      </nav>
      <Modal aberto={aberto} aoFechar={fechar} titulo="Tudo o que dá para cuidar">
        <nav aria-label="Todas as áreas do painel" className="-mx-3">
          <ul>
            {outros.map((i) => (
              <li key={i.href}>
                <Link href={i.href} onClick={fechar} aria-current={secaoAtiva(caminho, i.href) ? "page" : undefined} className={cx("flex min-h-14 items-center gap-3.5 rounded-campo px-3 py-2", secaoAtiva(caminho, i.href) ? "bg-bege" : "hover:bg-areia/25")}>
                  <i.icone aria-hidden className="size-6 shrink-0 text-marrom" strokeWidth={1.7} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">{i.rotulo}</span>
                    <span className="block text-[0.9375rem] leading-snug text-suave">{i.texto}</span>
                  </span>
                  <Conta n={pendencias[i.href] ?? 0} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="-mx-3 mt-2 border-t border-areia pt-2">
          <ControleFonte />
          <button
            type="button"
            disabled={saindo}
            onClick={() => {
              fechar();
              sair();
            }}
            className="flex min-h-12 w-full items-center gap-3.5 rounded-campo px-3 text-left font-semibold hover:bg-areia/25"
          >
            <LogOut aria-hidden className="size-6 text-marrom" strokeWidth={1.7} />
            Sair
          </button>
        </div>
      </Modal>
    </>
  );
}

export function CascaAdmin({ pendencias, children }: { pendencias: Pendencias; children: ReactNode }) {
  return (
    <>
      <Coluna pendencias={pendencias} />
      <Celular pendencias={pendencias} />
      <main id="conteudo" tabIndex={-1} className="min-h-dvh pb-[calc(var(--altura-barra)+env(safe-area-inset-bottom,0px)+2.5rem)] pt-(--altura-topo) outline-none lg:pb-16 lg:pl-[17.5rem] lg:pt-0">
        {children}
      </main>
    </>
  );
}
