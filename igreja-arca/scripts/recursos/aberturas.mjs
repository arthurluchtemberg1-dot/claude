/**
 * Telas de abertura do iPhone e do iPad (apple-touch-startup-image): logo clara sobre marrom profundo.
 * Uso, na raiz do projeto: node scripts/recursos/aberturas.mjs
 * Grava public/icons/abertura/*.png. A lista de aparelhos (largura, altura, densidade) fica em src/components/pwa/aberturas.json.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const lista = JSON.parse(await fs.readFile("src/components/pwa/aberturas.json", "utf8"));
const saida = path.join("public", "icons", "abertura");
await fs.mkdir(saida, { recursive: true });
for (const [l, a, d] of lista) {
  const largura = l * d;
  const altura = a * d;
  const logo = await sharp(path.join("public", "icons", "logo-clara.svg"), { density: 300 })
    .resize({ width: Math.round(Math.min(largura * 0.46, 760)) })
    .png()
    .toBuffer();
  await sharp({ create: { width: largura, height: altura, channels: 3, background: "#2B1D12" } })
    .composite([{ input: logo, gravity: "centre" }])
    .png({ palette: true, colours: 32, compressionLevel: 9 })
    .toFile(path.join(saida, `${largura}x${altura}.png`));
}
console.log(`${lista.length} telas de abertura em ${saida}`);
