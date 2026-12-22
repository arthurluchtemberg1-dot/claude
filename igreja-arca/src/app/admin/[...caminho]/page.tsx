import { notFound } from "next/navigation";
import { exigirPapelNaPagina } from "@/server/sessao";

export default async function SemPagina() {
  await exigirPapelNaPagina("admin", "/admin");
  notFound();
}
