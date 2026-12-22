import { MensagemErro } from "@/components/ui/Campo";

/** Erro geral de um formulário dentro de janela: fica à vista e é lido em voz alta. */
export function ErroGeral({ erro, campos }: { erro: string | null; campos?: Record<string, string> }) {
  if (!erro) return null;
  return (
    <div role="alert">
      <MensagemErro>{campos && Object.keys(campos).length > 1 ? erro : (Object.values(campos ?? {})[0] ?? erro)}</MensagemErro>
    </div>
  );
}
