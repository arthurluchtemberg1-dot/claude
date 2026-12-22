import { UserRound } from "lucide-react";
import { iniciais } from "@/lib/dominio";
import { cx } from "./cx";

const TAMANHOS = { pequeno: "size-9 text-[0.8125rem]", medio: "size-12 text-base", grande: "size-16 text-xl", enorme: "size-28 text-4xl" } as const;
const TONS = ["bg-bege text-marrom", "bg-areia text-profundo", "bg-marrom text-creme"] as const;

export interface AvatarProps {
  /** null = anônimo ou visitante (mostra uma silhueta). */
  nome: string | null;
  /** URL da foto, quando houver. */
  foto?: string | null;
  tamanho?: keyof typeof TAMANHOS;
  className?: string;
}

/** Decorativo: o nome da pessoa deve estar escrito ao lado. */
export function Avatar({ nome, foto, tamanho = "medio", className }: AvatarProps) {
  const tom = TONS[[...(nome ?? "")].reduce((s, c) => s + c.charCodeAt(0), 0) % TONS.length];
  return (
    <span aria-hidden className={cx("inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-bold tracking-[-0.02em]", TAMANHOS[tamanho], tom, className)}>
      {foto ? (
        // eslint-disable-next-line @next/next/no-img-element -- foto enviada pela pessoa, servida por rota própria
        <img src={foto} alt="" loading="lazy" className="size-full object-cover" />
      ) : nome ? (
        iniciais(nome)
      ) : (
        <UserRound className="size-1/2" strokeWidth={1.7} />
      )}
    </span>
  );
}
