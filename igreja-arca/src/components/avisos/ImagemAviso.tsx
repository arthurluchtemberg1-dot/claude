import { Foto } from "@/components/ui/Foto";
import { fotos, type NomeFoto } from "@/lib/fotos";
import type { Aviso } from "@/server/avisos";

export function temImagem(a: Pick<Aviso, "fotoUrl" | "imagemChave">): boolean {
  return !!a.fotoUrl || Object.hasOwn(fotos, a.imagemChave);
}

/** Preenche a caixa do pai com a foto enviada pela liderança ou com a foto da casa escolhida no painel. */
export function ImagemAviso({ a, corte = "auto", tamanhos, prioridade }: { a: Pick<Aviso, "fotoUrl" | "imagemChave">; corte?: "retrato" | "faixa" | "auto"; tamanhos?: string; prioridade?: boolean }) {
  if (a.fotoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- foto enviada pelo painel, servida por rota própria
    return <img src={a.fotoUrl} alt="" loading={prioridade ? "eager" : "lazy"} className="size-full object-cover" />;
  }
  return <Foto foto={fotos[a.imagemChave as NomeFoto] ?? fotos.igreja} corte={corte} tamanhos={tamanhos} prioridade={prioridade} />;
}
