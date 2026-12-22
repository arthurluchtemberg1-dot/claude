const LADO = 1600;
const LIMITE = 3_800_000;

/**
 * Reduz a foto no próprio aparelho antes de enviar: gasta menos internet e já deixa para trás
 * os dados escondidos do arquivo (local, data, aparelho). Lança Error com texto pronto para mostrar.
 */
export async function reduzirFoto(arquivo: File): Promise<Blob> {
  if (arquivo.type && !arquivo.type.startsWith("image/")) throw new Error("Este arquivo não é uma foto. Escolha uma imagem, por favor.");
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const escala = Math.min(1, LADO / Math.max(img.naturalWidth, img.naturalHeight));
    const tela = document.createElement("canvas");
    tela.width = Math.max(1, Math.round(img.naturalWidth * escala));
    tela.height = Math.max(1, Math.round(img.naturalHeight * escala));
    const c = tela.getContext("2d");
    if (!c) throw new Error();
    // PNG com transparência viraria fundo preto no JPG.
    c.fillStyle = "#faf6ef";
    c.fillRect(0, 0, tela.width, tela.height);
    c.drawImage(img, 0, 0, tela.width, tela.height);
    for (const qualidade of [0.85, 0.7, 0.55]) {
      const blob = await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/jpeg", qualidade));
      if (blob && blob.size <= LIMITE) return blob;
    }
    throw new Error();
  } catch {
    throw new Error("Não conseguimos abrir esta foto. Tente outra, em JPG ou PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
