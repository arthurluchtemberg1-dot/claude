import type { ReactNode } from "react";
import { Foto } from "@/components/ui/Foto";
import { LinkBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import type { NomeFoto } from "@/lib/fotos";
import type { Testemunho } from "@/server/testemunhos";
import { Peca, type Diagramacao } from "./Peca";

const RITMO: Diagramacao[] = ["abertura", "citacao", "manchete", "soleira", "palavra", "abertura", "manchete", "citacao", "soleira"];

/** Fotos dos cultos entre as histórias: blocos próprios, sem nome e sem legenda, para nunca parecerem retrato de quem escreveu. */
const RETRATOS: { foto: NomeFoto; proporcao: string; arco: boolean }[] = [
  { foto: "igreja", proporcao: "4/5", arco: true },
  { foto: "alegria", proporcao: "1/1", arco: false },
  { foto: "familia", proporcao: "3/4", arco: true },
  { foto: "hero", proporcao: "4/3", arco: false },
  { foto: "louvor", proporcao: "3/4", arco: true },
  { foto: "joelhos", proporcao: "1/1", arco: false },
];

function Retrato({ n, quadrado }: { n: number; quadrado?: boolean }) {
  const r = RETRATOS[n % RETRATOS.length]!;
  return (
    <div className="arco-caixa mb-5 break-inside-avoid sm:mb-6">
      <div className={cx("overflow-hidden bg-areia", r.arco ? "arco" : "rounded-cartao")} style={{ aspectRatio: quadrado ? "1/1" : r.proporcao }}>
        <Foto foto={r.foto} tamanhos="(min-width: 64rem) 24rem, (min-width: 40rem) 46vw, 92vw" />
      </div>
    </div>
  );
}

function Convite() {
  return (
    <div className="mb-5 break-inside-avoid rounded-cartao border-[1.5px] border-dashed border-campo px-6 py-8 sm:mb-6 sm:px-8">
      <p className="text-secao text-marrom">Este espaço está guardado para a sua história</p>
      <p className="mt-3">Pequena ou grande, recente ou antiga. Alguém precisa ouvir justamente essa.</p>
      <LinkBotao href="/testemunhos/novo" variante="suave" className="mt-5">
        Contar a minha
      </LinkBotao>
    </div>
  );
}

/** Uma "edição" do mural. Cada página vira um bloco próprio, para nada mudar de lugar ao pedir mais. */
export function Mural({ itens, edicao, comConvite }: { itens: Testemunho[]; /** 0 na primeira página. */ edicao: number; comConvite?: boolean }) {
  const blocos: ReactNode[] = [];
  let foto = edicao * 4;
  itens.forEach((t, i) => {
    blocos.push(<Peca key={t.id} t={t} forma={RITMO[(i + edicao * 2) % RITMO.length]!} />);
    if (i % 3 === 0 && (itens.length > 2 || i === 0)) blocos.push(<Retrato key={`f${foto}`} n={foto++} quadrado={itens.length <= 2} />);
    if (comConvite && i === Math.min(4, itens.length - 1)) blocos.push(<Convite key="convite" />);
  });
  return <div className={cx("gap-5 sm:gap-6", itens.length > 2 ? "sm:columns-2 lg:columns-3" : "sm:columns-2")}>{blocos}</div>;
}
