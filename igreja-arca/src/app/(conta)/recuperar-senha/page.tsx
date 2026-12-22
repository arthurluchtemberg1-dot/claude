import type { Metadata } from "next";
import { FormularioRecuperar } from "@/components/conta/FormularioRecuperar";
import { MolduraConta } from "@/components/conta/MolduraConta";

export const metadata: Metadata = { title: "Recuperar senha", robots: { index: false } };

export default function PaginaRecuperar() {
  return (
    <MolduraConta foto="maosOracao" titulo="Esqueceu a senha? Acontece" texto="Diga o e-mail da sua conta e a gente te ajuda a voltar para casa.">
      <FormularioRecuperar />
    </MolduraConta>
  );
}
