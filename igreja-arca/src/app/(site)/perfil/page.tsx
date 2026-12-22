import { Provisoria } from "@/components/shell/Provisoria";
import { exigirLogin } from "@/server/sessao";

export const metadata = { title: "Minha conta" };

export default async function Pagina() {
  await exigirLogin("/perfil");
  return <Provisoria forma="simples" titulo="Minha conta" texto="A sua caminhada na Arca fica guardada aqui." />;
}
