import { TelaNaoEncontrada } from "@/components/shell/TelaNaoEncontrada";

export const metadata = { title: "Página não encontrada" };

export default function NaoEncontradaGeral() {
  return (
    <main id="conteudo">
      <TelaNaoEncontrada />
    </main>
  );
}
