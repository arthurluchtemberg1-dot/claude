import { dataSP, formatarDataLonga, horaDoInstante, partesSP } from "@/lib/tempo";

/** "domingo, 27 de dezembro, das 20h às 21h45" (com o ano quando não é o atual). */
export function quandoPorExtenso(inicio: Date, fim: Date | null, agora: Date): string {
  const outroAno = partesSP(inicio).ano !== partesSP(agora).ano;
  const dia = formatarDataLonga(dataSP(inicio), outroAno);
  return fim ? `${dia}, das\u00a0${horaDoInstante(inicio)} às\u00a0${horaDoInstante(fim)}` : `${dia}, às\u00a0${horaDoInstante(inicio)}`;
}
export function maiuscula(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
/** Quantas pessoas a casa espera (quem confirmou e quem vem junto). */
export function esperados(n: number): string {
  return n === 1 ? "1 pessoa confirmada" : `${n} pessoas confirmadas`;
}
