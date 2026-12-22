/** Corta a foto em quadrado e reduz para 640px antes de enviar (celular manda arquivos enormes). */
export async function reduzirFoto(arquivo: File, lado = 640): Promise<Blob> {
  let imagem: ImageBitmap;
  try {
    imagem = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Não conseguimos abrir esta foto. Tente uma imagem JPG, PNG ou WebP.");
  }
  const corte = Math.min(imagem.width, imagem.height);
  const final = Math.min(lado, corte);
  const tela = document.createElement("canvas");
  tela.width = final;
  tela.height = final;
  const ctx = tela.getContext("2d");
  if (!ctx) throw new Error("Este navegador não conseguiu preparar a foto.");
  // Fundo creme para imagens com transparência, já que o JPG não tem.
  ctx.fillStyle = "#faf6ef";
  ctx.fillRect(0, 0, final, final);
  ctx.drawImage(imagem, (imagem.width - corte) / 2, (imagem.height - corte) / 2, corte, corte, 0, 0, final, final);
  imagem.close();
  const blob = await new Promise<Blob | null>((r) => tela.toBlob(r, "image/jpeg", 0.86));
  if (!blob) throw new Error("Este navegador não conseguiu preparar a foto.");
  return blob;
}
