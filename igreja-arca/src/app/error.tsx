"use client";

import { TelaErro } from "@/components/shell/TelaErro";

/** Cobre falhas nos layouts (ex.: banco fora do ar), quando nem o menu carregou. */
export default function ErroGeral(p: { error: unknown; retry: () => void }) {
  return (
    <main id="conteudo">
      <TelaErro {...p} />
    </main>
  );
}
