import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { cx } from "@/components/ui/cx";
import { Foto } from "@/components/ui/Foto";
import { fotos, type NomeFoto } from "@/lib/fotos";
import type { Ministerio } from "@/server/servir";
import { IconeMinisterio } from "./IconeMinisterio";

const fotoDe = (m: Ministerio) => fotos[m.fotoChave as NomeFoto] ?? fotos.igreja;

function Vagas({ m, className }: { m: Ministerio; className?: string }) {
  return <span className={cx("block text-[0.9375rem] font-semibold", className)}>{m.vagasAbertas ? m.vagasTexto || "Aberto para novos voluntários" : "Equipe completa no momento"}</span>;
}
function Seta({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cx("flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-current transition-transform duration-300 ease-casa group-hover:-translate-y-0.5 group-hover:translate-x-0.5", className)}>
      <ArrowUpRight className="size-5" strokeWidth={1.9} />
    </span>
  );
}

type Forma = "vitrine" | "porta" | "noite" | "dupla" | "faixa" | "bege" | "contorno";
/** A ordem dá o ritmo do mural: grande, porta, texto, dupla, faixa inteira e três menores. */
const RITMO: { forma: Forma; largura: string }[] = [
  { forma: "vitrine", largura: "lg:col-span-7" },
  { forma: "porta", largura: "lg:col-span-5" },
  { forma: "noite", largura: "lg:col-span-4" },
  { forma: "dupla", largura: "lg:col-span-8" },
  { forma: "faixa", largura: "sm:col-span-2 lg:col-span-12" },
  { forma: "porta", largura: "lg:col-span-4" },
  { forma: "bege", largura: "lg:col-span-4" },
  { forma: "contorno", largura: "sm:col-span-2 lg:col-span-4" },
];
const BASE = "group relative block h-full overflow-hidden transition-[transform,box-shadow] duration-300 ease-casa active:scale-[0.99]";

function Peca({ m, forma }: { m: Ministerio; forma: Forma }) {
  const href = `/servir/${m.id}`;
  if (forma === "vitrine" || forma === "faixa") {
    const faixa = forma === "faixa";
    return (
      <Link href={href} className={cx(BASE, "tom-escuro isolate flex items-end bg-profundo", faixa ? "min-h-[26rem] rounded-cartao lg:min-h-[24rem]" : "arco-baixo min-h-[30rem] lg:min-h-[36rem]")}>
        <Foto foto={fotoDe(m)} corte={faixa ? "auto" : "retrato"} decorativa tamanhos={faixa ? "(min-width: 78rem) 74rem, 92vw" : "(min-width: 64rem) 44rem, 92vw"} className="absolute inset-0 -z-10 transition-transform duration-700 ease-casa group-hover:scale-[1.03]" />
        <span aria-hidden className={cx("absolute inset-0 -z-10", faixa ? "bg-linear-to-t from-profundo via-profundo/60 to-profundo/10 lg:bg-linear-to-r lg:via-profundo/75 lg:to-transparent" : "bg-linear-to-t from-profundo via-profundo/55 via-45% to-transparent")} />
        <span className={cx("flex w-full items-end justify-between gap-5 p-6 sm:p-9", faixa && "lg:py-14")}>
          <span className={faixa ? "max-w-md" : "max-w-sm"}>
            <span role="heading" aria-level={3} className="block text-secao">
              {m.nome}
            </span>
            <span className="mt-2.5 block text-guia">{m.resumo}</span>
            <Vagas m={m} className="mt-4 text-areia" />
          </span>
          <Seta />
        </span>
      </Link>
    );
  }
  if (forma === "porta") {
    return (
      <Link href={href} className={cx(BASE, "flex flex-col rounded-b-cartao")}>
        <span className="arco-caixa block min-h-0 grow">
          <span className="arco relative block h-full min-h-[21rem] overflow-hidden bg-areia">
            <Foto foto={fotoDe(m)} decorativa tamanhos="(min-width: 64rem) 30rem, 92vw" className="absolute inset-0 transition-transform duration-700 ease-casa group-hover:scale-[1.03]" />
          </span>
        </span>
        <span className="flex items-start justify-between gap-4 px-1 pb-1 pt-5">
          <span>
            <span role="heading" aria-level={3} className="block text-secao text-marrom">
              {m.nome}
            </span>
            <span className="mt-1.5 block text-suave">{m.resumo}</span>
            <Vagas m={m} className="mt-2.5 text-marrom" />
          </span>
          <Seta className="text-marrom" />
        </span>
      </Link>
    );
  }
  if (forma === "dupla") {
    return (
      <Link href={href} className={cx(BASE, "grid rounded-cartao bg-bege sm:max-lg:grid-cols-1 lg:grid-cols-[1.1fr_1fr]")}>
        <span className="relative block h-64 overflow-hidden lg:h-full lg:min-h-[23rem]">
          <Foto foto={fotoDe(m)} corte="faixa" decorativa tamanhos="(min-width: 64rem) 26rem, 92vw" className="absolute inset-0 transition-transform duration-700 ease-casa group-hover:scale-[1.03]" />
        </span>
        <span className="flex flex-col justify-between gap-8 p-6 sm:p-8">
          <IconeMinisterio nome={m.icone} className="size-9 text-marrom" />
          <span>
            <span role="heading" aria-level={3} className="block text-secao text-marrom">
              {m.nome}
            </span>
            <span className="mt-2 block">{m.resumo}</span>
            <Vagas m={m} className="mt-4 text-marrom" />
          </span>
        </span>
      </Link>
    );
  }
  const tons = { noite: "tom-escuro bg-profundo", bege: "arco-baixo bg-areia pt-14!", contorno: "border-[1.5px] border-areia text-marrom" } as const;
  return (
    <Link href={href} className={cx(BASE, "flex flex-col justify-between gap-10 p-6 sm:p-8 lg:min-h-[21rem]", forma !== "bege" && "rounded-cartao", tons[forma])}>
      <span className="flex items-start justify-between">
        <IconeMinisterio nome={m.icone} className={cx("size-10", forma === "noite" && "text-dourado")} />
        <Seta />
      </span>
      <span>
        <span role="heading" aria-level={3} className="block text-secao">
          {m.nome}
        </span>
        <span className={cx("mt-2.5 block", forma === "contorno" && "text-suave")}>{m.resumo}</span>
        <Vagas m={m} className="mt-4" />
      </span>
    </Link>
  );
}

export function MuralMinisterios({ ministerios }: { ministerios: Ministerio[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-7">
      {ministerios.map((m, i) => {
        const { forma, largura } = RITMO[i % RITMO.length]!;
        return (
          <li key={m.id} className={cx("ao-rolar", largura)}>
            <Peca m={m} forma={forma} />
          </li>
        );
      })}
    </ul>
  );
}
