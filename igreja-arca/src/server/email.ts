import "server-only";

export function emailConfigurado(): boolean {
  return !!process.env.RESEND_API_KEY?.trim();
}

/** Envia o link de redefinição pela Resend. Devolve false se não conseguiu. */
export async function enviarEmailRedefinicao(para: string, nome: string, link: string): Promise<boolean> {
  const chave = process.env.RESEND_API_KEY?.trim();
  if (!chave) return false;
  const primeiro = nome.split(/\s+/)[0] ?? nome;
  const texto = [
    `Oi, ${primeiro}.`,
    "",
    "Recebemos um pedido para criar uma nova senha no app da Igreja Arca.",
    `Para escolher a nova senha, abra este link (vale por 1 hora): ${link}`,
    "",
    "Se não foi você, pode ignorar esta mensagem. Sua senha continua a mesma.",
    "",
    "Com carinho,",
    "Igreja Arca",
  ].join("\n");
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_REMETENTE ?? "Igreja Arca <onboarding@resend.dev>",
        to: [para],
        subject: "Sua nova senha no app da Arca",
        text: texto,
      }),
      signal: AbortSignal.timeout(8000),
    });
    return r.ok;
  } catch (e) {
    console.error("[arca] falha ao enviar e-mail:", e);
    return false;
  }
}
