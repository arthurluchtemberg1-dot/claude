"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cx } from "@/components/ui/cx";
import { Foto, FotoArco } from "@/components/ui/Foto";
import { Recipiente } from "@/components/ui/Texto";
import type { NomeFoto } from "@/lib/fotos";

const CAMINHOS: { href: string; titulo: string; texto: string; foto: NomeFoto }[] = [
  { href: "/oracao", titulo: "Preciso de oração", texto: "Você escreve, a família ora. Pode ser em segredo.", foto: "joelhos" },
  { href: "/batismo#batizar", titulo: "Quero me batizar", texto: "Declarar que pertence a Jesus, com festa.", foto: "familia" },
  { href: "/servir", titulo: "Quero servir", texto: "Tem um lugar na casa que combina com você.", foto: "alegria" },
  { href: "/batismo#membresia", titulo: "Quero fazer parte", texto: "Chamar a Arca de casa e a gente de família.", foto: "comunhao" },
];

/** Quatro vontades do coração em letras grandes. No computador, a foto acompanha a escolha. */
export function Atalhos() {
  const [ativo, setAtivo] = useState(0);
  return (
    <section aria-labelledby="atalhos-titulo" className="py-16 sm:py-24 lg:py-28">
      <Recipiente className="grid items-center gap-16 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:gap-24">
        <div>
          <h2 id="atalhos-titulo" className="text-guia font-semibold text-suave">
            O que está no seu coração hoje?
          </h2>
          <ul className="mt-5 border-t-[1.5px] border-areia">
            {CAMINHOS.map((c, i) => (
              <li key={c.href} className="border-b-[1.5px] border-areia">
                <Link href={c.href} onMouseEnter={() => setAtivo(i)} onFocus={() => setAtivo(i)} className="group flex items-center gap-4 py-5 sm:gap-6 sm:py-6">
                  <span aria-hidden className="relative h-18 w-14 shrink-0 overflow-hidden rounded-[1.75rem_1.75rem_0.5rem_0.5rem] bg-areia lg:hidden">
                    <Foto foto={c.foto} decorativa tamanhos="4rem" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cx("block text-[clamp(1.5rem,0.9rem+3vw,3.5rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-marrom transition-[transform,opacity] duration-300 ease-casa", ativo === i ? "lg:translate-x-2" : "lg:opacity-60 lg:group-hover:opacity-100")}>{c.titulo}</span>
                    <span className="mt-1 block text-suave">{c.texto}</span>
                  </span>
                  <ArrowRight aria-hidden className="size-6 shrink-0 text-marrom transition-transform duration-300 ease-casa group-hover:translate-x-1.5 sm:size-8" strokeWidth={1.7} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div aria-hidden className="hidden lg:block">
          <div className="relative">
            {CAMINHOS.map((c, i) => (
              <div key={c.foto} className={cx("transition-opacity duration-500 ease-casa", i > 0 && "absolute inset-0", ativo === i ? "opacity-100" : "opacity-0")}>
                <FotoArco foto={c.foto} forma="janela" decorativa proporcao="3/4" tamanhos="28rem" />
              </div>
            ))}
          </div>
        </div>
      </Recipiente>
    </section>
  );
}
