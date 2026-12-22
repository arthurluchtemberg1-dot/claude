import { Provisoria } from "@/components/shell/Provisoria";

export const metadata = { title: "Testemunhos" };

export default function Pagina() {
  return <Provisoria forma="trio" fotos={["comunhao", "igreja", "alegria"]} titulo="O que Deus tem feito entre nós" texto="Histórias de gente da casa, contadas por quem viveu." />;
}
