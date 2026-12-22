import type { ReactNode } from "react";

/** Remonta a cada navegação: a tela nova clareia suavemente. Só opacidade, para não prender elementos fixos. */
export default function TransicaoDeTela({ children }: { children: ReactNode }) {
  return <div className="animate-clarear">{children}</div>;
}
