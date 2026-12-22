import { q } from "@/lib/db";
import { SEM_CACHE } from "@/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try {
    await q("select 1");
    return Response.json({ ok: true }, { headers: SEM_CACHE });
  } catch (e) {
    console.error("[arca] banco indisponível:", e);
    return Response.json({ ok: false }, { status: 503, headers: SEM_CACHE });
  }
}
