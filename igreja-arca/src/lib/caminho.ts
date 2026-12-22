/** Só aceita caminhos internos, para `?voltar=` nunca levar a outro site. */
export function caminhoSeguro(valor: string | null | undefined, padrao = "/"): string {
  if (!valor || !valor.startsWith("/") || /[\\\s\u0000-\u001f]/.test(valor)) return padrao;
  try {
    const url = new URL(valor, "https://arca.invalid");
    if (url.origin !== "https://arca.invalid" || valor.startsWith("//") || url.pathname.startsWith("//")) return padrao;
    if (url.pathname.startsWith("/api/") || url.pathname === "/entrar" || url.pathname === "/cadastro") return padrao;
    return url.pathname + url.search + url.hash;
  } catch {
    return padrao;
  }
}

/** Endereço de uma foto enviada pelo app (a rota confere se quem pede pode ver). */
export function urlFoto(fotoId: string | null | undefined): string | null {
  return fotoId ? `/api/fotos/${encodeURIComponent(fotoId)}` : null;
}
