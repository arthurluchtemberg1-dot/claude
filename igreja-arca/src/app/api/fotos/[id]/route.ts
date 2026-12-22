import { lerFoto } from "@/server/fotos";
import { responder } from "@/server/http";
import { atorAtual } from "@/server/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  return responder(async () => {
    const f = await lerFoto(await atorAtual(), (await params).id);
    return new Response(new Uint8Array(f.bytes), {
      headers: {
        "Content-Type": f.mime,
        // Curto de propósito: se a moderação voltar atrás, a foto some em minutos.
        "Cache-Control": f.publica ? "public, max-age=300" : "private, no-store",
        "Content-Security-Policy": "default-src 'none'",
      },
    });
  });
}
