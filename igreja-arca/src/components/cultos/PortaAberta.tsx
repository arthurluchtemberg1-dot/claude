import { Check } from "lucide-react";
import { cx } from "@/components/ui/cx";
import e from "./cultos.module.css";

/** Celebração: as folhas da porta se abrem e a luz da casa aparece. Com menos movimento, já surge aberta. */
export function PortaAberta() {
  return (
    <div aria-hidden className={e.porta}>
      <span className={e.onda} />
      <span className={e.onda} />
      <span className={e.vao}>
        <span className={e.luz} />
        <span className={cx(e.folha, e.esquerda)} />
        <span className={cx(e.folha, e.direita)} />
        <span className={cx(e.selo, "flex size-14 items-center justify-center rounded-full bg-marrom text-creme shadow-alta")}>
          <Check className="size-7" strokeWidth={2.6} />
        </span>
      </span>
    </div>
  );
}
