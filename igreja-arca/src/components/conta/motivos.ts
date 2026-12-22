/** Por que a pessoa foi levada a /entrar. Só chaves conhecidas entram na URL. */
export const MOTIVOS = {
  presenca: "Para guardar o seu lugar no culto, a gente precisa saber quem está chegando.",
  testemunho: "Para contar o que Deus fez, entre na sua conta. Você ainda pode publicar sem mostrar o nome.",
  gloria: "Entre na sua conta para celebrar este testemunho com a família.",
  oracao: "Para a família orar com você, entre na sua conta ou crie uma. Leva um minutinho.",
  servir: "Que alegria você querer servir. Entre na sua conta para a gente te encontrar.",
  batismo: "Que passo bonito. Entre na sua conta para a liderança caminhar com você.",
  encontro: "Para confirmar que você vem, entre na sua conta ou crie uma.",
} as const;

export type MotivoConta = keyof typeof MOTIVOS;

export function textoDoMotivo(motivo: string | undefined): string | null {
  return motivo && Object.hasOwn(MOTIVOS, motivo) ? MOTIVOS[motivo as MotivoConta] : null;
}

/** Monta /entrar ou /cadastro guardando para onde voltar e o motivo. */
export function linkConta(pagina: "/entrar" | "/cadastro", voltar?: string | null, motivo?: string | null): string {
  const p = new URLSearchParams();
  if (voltar && voltar !== "/") p.set("voltar", voltar);
  if (textoDoMotivo(motivo ?? undefined)) p.set("motivo", motivo as string);
  const q = p.toString();
  return q ? `${pagina}?${q}` : pagina;
}
