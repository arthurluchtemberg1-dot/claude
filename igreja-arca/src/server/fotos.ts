import "server-only";
import sharp from "sharp";
import { novoId, q, um } from "@/lib/db";
import { temPapel } from "@/lib/dominio";
import { exigirAtor, exigirPapelDe, type Ator } from "./auth";
import { erros } from "./erros";

export const USOS_FOTO = ["avatar", "testemunho", "aviso"] as const;
export type UsoFoto = (typeof USOS_FOTO)[number];
/** A Vercel recusa corpos acima de ~4,5 MB; o cliente reduz a foto antes de enviar. */
export const TAMANHO_MAXIMO_ENVIO = 4 * 1024 * 1024;
const LADO_MAXIMO: Record<UsoFoto, number> = { avatar: 512, testemunho: 1600, aviso: 1600 };
const FORMATOS = new Set(["jpeg", "png", "webp"]);
const MSG_FORMATO = "Não conseguimos abrir esta foto. Envie uma imagem JPG, PNG ou WebP.";

/**
 * Guarda uma foto. O arquivo é decodificado e gravado de novo em WebP: isso prova que é
 * mesmo uma imagem e elimina os metadados (local, aparelho, data) que poderiam identificar alguém.
 */
export async function salvarFoto(ator: Ator | null, bytes: Uint8Array, uso: UsoFoto): Promise<{ id: string }> {
  const eu = uso === "aviso" ? exigirPapelDe(ator, "admin") : exigirAtor(ator);
  if (bytes.byteLength === 0) throw erros.invalido("Escolha uma foto para enviar.");
  if (bytes.byteLength > TAMANHO_MAXIMO_ENVIO) throw erros.invalido("Esta foto é grande demais. Envie uma de até 4 MB.");
  const recentes = await um<{ n: number }>("select count(*)::int as n from fotos where dono_id = $1 and criado_em > $2", [eu.id, new Date(Date.now() - 3_600_000)]);
  if ((recentes?.n ?? 0) >= 30) throw erros.limite("Você já enviou muitas fotos agora há pouco. Espere um pouquinho e tente de novo.");
  // Faxina: envios abandonados há mais de um dia, que nunca foram usados em nada.
  await q(
    `delete from fotos f where f.dono_id = $1 and f.criado_em < $2
       and not exists (select 1 from usuarios u where u.foto_id = f.id)
       and not exists (select 1 from testemunhos t where t.foto_id = f.id)
       and not exists (select 1 from avisos a where a.foto_id = f.id)`,
    [eu.id, new Date(Date.now() - 86_400_000)],
  );
  let saida: { data: Buffer; info: { width: number; height: number; size: number } };
  try {
    const imagem = sharp(bytes, { limitInputPixels: 50_000_000, failOn: "error" });
    const meta = await imagem.metadata();
    if (!meta.format || !FORMATOS.has(meta.format)) throw new Error("formato");
    const lado = LADO_MAXIMO[uso];
    saida = await imagem
      .rotate()
      .resize({ width: lado, height: lado, fit: uso === "avatar" ? "cover" : "inside", withoutEnlargement: uso !== "avatar" })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw erros.invalido(MSG_FORMATO);
  }
  const id = novoId();
  await q("insert into fotos (id, dono_id, uso, mime, largura, altura, tamanho, bytes) values ($1,$2,$3,'image/webp',$4,$5,$6,$7)", [
    id,
    eu.id,
    uso,
    saida.info.width,
    saida.info.height,
    saida.info.size,
    saida.data,
  ]);
  return { id };
}

/** Confere se a foto foi enviada por esta pessoa, para este uso, e ainda está livre. */
export async function exigirFotoMinha(eu: Ator, fotoId: string, uso: UsoFoto): Promise<void> {
  const f = await um(
    `select 1 from fotos f where f.id = $1 and f.dono_id = $2 and f.uso = $3
       and not exists (select 1 from testemunhos t where t.foto_id = f.id)`,
    [fotoId, eu.id, uso],
  );
  if (!f) throw erros.invalido("Não encontramos a foto enviada. Escolha a foto de novo, por favor.", { fotoId: "Envie a foto novamente." });
}

export interface FotoEntregue {
  bytes: Uint8Array;
  mime: string;
  /** Pública: já aprovada ou publicada. Privada: jamais guardar em cache compartilhado. */
  publica: boolean;
}

/**
 * Entrega uma foto respeitando a moderação:
 * - testemunho: pública só depois de aprovado; antes, só autor e admin;
 * - aviso: pública se algum aviso publicado a usa; antes, só admin;
 * - avatar: só para quem entrou na conta (e apenas enquanto for o avatar atual).
 * Em qualquer outro caso responde "não encontrado", sem confirmar que a foto existe.
 */
export async function lerFoto(ator: Ator | null, id: string): Promise<FotoEntregue> {
  const f = await um<{ uso: UsoFoto; dono_id: string | null; mime: string; publica: boolean; avatar_atual: boolean }>(
    `select f.uso, f.dono_id, f.mime,
       (exists (select 1 from testemunhos t where t.foto_id = f.id and t.status = 'aprovado')
         or exists (select 1 from avisos a where a.foto_id = f.id and a.publicado)) as publica,
       exists (select 1 from usuarios u where u.foto_id = f.id and u.ativo) as avatar_atual
     from fotos f where f.id = $1`,
    [id],
  );
  const pode = !!f && (f.publica || (!!ator && (f.dono_id === ator.id || temPapel(ator.papel, "admin") || (f.uso === "avatar" && f.avatar_atual))));
  if (!f || !pode) throw erros.naoEncontrado("Foto não encontrada.");
  const b = await um<{ bytes: Uint8Array }>("select bytes from fotos where id = $1", [id]);
  if (!b) throw erros.naoEncontrado("Foto não encontrada.");
  return { bytes: b.bytes, mime: f.mime, publica: f.publica };
}
