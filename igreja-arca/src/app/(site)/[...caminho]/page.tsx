import { notFound } from "next/navigation";

export const metadata = { title: "Página não encontrada" };

/** Qualquer endereço desconhecido mostra a tela de não encontrado com o menu da casa. */
export default function CaminhoDesconhecido() {
  notFound();
}
