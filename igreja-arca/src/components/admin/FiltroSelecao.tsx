"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CampoSelecao, type Opcao } from "@/components/ui/Campo";

/** Filtro por lista que guarda a escolha no endereço da página. */
export function FiltroSelecao({ rotulo, chave, valor, vazio, opcoes }: { rotulo: string; chave: string; valor: string; vazio: string; opcoes: Opcao[] }) {
  const router = useRouter();
  const caminho = usePathname();
  const atuais = useSearchParams();
  return (
    <CampoSelecao
      className="mt-4 max-w-sm"
      rotulo={rotulo}
      nome={chave}
      vazio={vazio}
      opcoes={opcoes}
      value={valor}
      onChange={(e) => {
        const p = new URLSearchParams(atuais);
        if (e.target.value) p.set(chave, e.target.value);
        else p.delete(chave);
        router.push(p.size ? `${caminho}?${p}` : caminho, { scroll: false });
      }}
    />
  );
}
