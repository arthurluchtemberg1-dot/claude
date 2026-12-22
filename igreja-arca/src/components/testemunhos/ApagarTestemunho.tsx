"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Botao } from "@/components/ui/Botao";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { useAcao } from "@/components/ui/useAcao";
import { acaoExcluirTestemunho } from "@/server/acoes/testemunhos";

export function ApagarTestemunho({ id }: { id: string }) {
  const router = useRouter();
  const confirmar = useConfirmar();
  const { executar, enviando } = useAcao(acaoExcluirTestemunho, { aoSucesso: () => router.replace("/testemunhos") });
  return (
    <Botao
      variante="texto"
      icone={Trash2}
      carregando={enviando}
      onClick={async () => {
        if (await confirmar({ titulo: "Apagar esta história?", texto: "Ela sai do mural para sempre, com a foto e tudo. Não dá para desfazer.", confirmar: "Apagar", perigo: true })) executar({ id });
      }}
    >
      Apagar a minha história
    </Botao>
  );
}
