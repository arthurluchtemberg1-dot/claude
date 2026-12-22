import { urlFoto } from "@/lib/caminho";
import { erros } from "@/server/erros";
import { salvarFoto, TAMANHO_MAXIMO_ENVIO, USOS_FOTO, type UsoFoto } from "@/server/fotos";
import { responder, SEM_CACHE } from "@/server/http";
import { atorAtual, exigirMesmaOrigem } from "@/server/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST multipart: `arquivo` (imagem) + `uso` (avatar | testemunho | aviso). */
export async function POST(req: Request): Promise<Response> {
  return responder(async () => {
    await exigirMesmaOrigem();
    const eu = await atorAtual();
    if (!eu) throw erros.naoAutenticado();
    if (Number(req.headers.get("content-length") ?? 0) > TAMANHO_MAXIMO_ENVIO + 20_000) throw erros.invalido("Esta foto é grande demais. Envie uma de até 4 MB.");
    const form = await req.formData().catch(() => null);
    const arquivo = form?.get("arquivo");
    const uso = form?.get("uso");
    if (!(arquivo instanceof Blob)) throw erros.invalido("Escolha uma foto para enviar.");
    if (typeof uso !== "string" || !USOS_FOTO.includes(uso as UsoFoto)) throw erros.invalido("Não entendemos para onde vai esta foto.");
    if (arquivo.size > TAMANHO_MAXIMO_ENVIO) throw erros.invalido("Esta foto é grande demais. Envie uma de até 4 MB.");
    const { id } = await salvarFoto(eu, new Uint8Array(await arquivo.arrayBuffer()), uso as UsoFoto);
    return Response.json({ ok: true, dados: { id, url: urlFoto(id) } }, { status: 201, headers: SEM_CACHE });
  });
}
