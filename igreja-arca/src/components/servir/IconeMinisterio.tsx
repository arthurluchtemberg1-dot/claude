import { createElement } from "react";
import { iconeDoMinisterio } from "./icones";

export function IconeMinisterio({ nome, className }: { nome: string; className?: string }) {
  return createElement(iconeDoMinisterio(nome), { "aria-hidden": true, strokeWidth: 1.7, className });
}
