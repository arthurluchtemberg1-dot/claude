"use client";

import { Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { useConfirmar } from "@/components/ui/Confirmacao";
import { useAcao } from "@/components/ui/useAcao";
import { acaoExcluirAviso, acaoFixarAviso } from "@/server/acoes/avisos";

/** `soExcluir`: na tela de edição, onde fixar já está no formulário. Depois de excluir, volta à lista. */
export function AcoesAviso({ id, titulo, fixado, interessados, soExcluir }: { id: string; titulo: string; fixado: boolean; interessados: number; soExcluir?: boolean }) {
  const confirmar = useConfirmar();
  const router = useRouter();
  const fixar = useAcao(acaoFixarAviso);
  const excluir = useAcao(acaoExcluirAviso, { aoSucesso: () => soExcluir && router.replace("/admin/avisos") });
  return (
    <div className="flex flex-wrap gap-2">
      {!soExcluir && (
        <>
          <LinkBotao href={`/admin/avisos/${id}`} variante="suave" tamanho="pequeno" icone={Pencil}>
            Editar<span className="sr-only"> {titulo}</span>
          </LinkBotao>
          <Botao variante="contorno" tamanho="pequeno" icone={fixado ? PinOff : Pin} carregando={fixar.enviando} onClick={() => fixar.executar({ id, fixado: !fixado })}>
            {fixado ? "Soltar do topo" : "Fixar no topo"}
            <span className="sr-only">: {titulo}</span>
          </Botao>
        </>
      )}
      <Botao
        variante="perigo"
        tamanho="pequeno"
        icone={Trash2}
        carregando={excluir.enviando}
        onClick={async () => {
          const texto = interessados > 0 ? `"${titulo}" sai do mural e a lista de ${interessados === 1 ? "1 pessoa confirmada" : `${interessados} pessoas confirmadas`} se perde. Não dá para desfazer.` : `"${titulo}" sai do mural de vez. Não dá para desfazer.`;
          if (await confirmar({ titulo: "Excluir este aviso?", texto, confirmar: "Excluir aviso", perigo: true })) excluir.executar({ id });
        }}
      >
        {soExcluir ? "Excluir este aviso" : "Excluir"}
        {!soExcluir && <span className="sr-only"> {titulo}</span>}
      </Botao>
    </div>
  );
}
