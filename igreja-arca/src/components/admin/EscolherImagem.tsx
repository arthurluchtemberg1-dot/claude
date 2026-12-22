"use client";

import { Check, ImageOff, ImagePlus, LoaderCircle } from "lucide-react";
import { useId, useState } from "react";
import { cx } from "@/components/ui/cx";
import { MensagemErro } from "@/components/ui/Campo";
import { Foto } from "@/components/ui/Foto";
import { fotos, type NomeFoto } from "@/lib/fotos";
import type { Resultado } from "@/lib/dominio";

export interface Imagem {
  /** Foto da casa (src/lib/fotos.ts) ou "". */
  chave: string;
  /** Foto enviada agora ou antes, com o endereço para mostrar. */
  envio: { id: string; url: string } | null;
}

const LEGENDAS: Record<NomeFoto, string> = {
  hero: "Braços abertos",
  louvor: "Cantando no louvor",
  igreja: "Adorando",
  joelhos: "De joelhos",
  voz: "Voz do louvor",
  maosOracao: "Mãos levantadas",
  familia: "Família",
  comunhao: "Comunhão",
  alegria: "Alegria",
};

/** Reduz a foto no próprio aparelho antes de enviar: gasta menos internet e cabe no limite. */
async function reduzir(arquivo: File): Promise<Blob> {
  const imagem = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, 1600 / Math.max(imagem.width, imagem.height));
  const tela = document.createElement("canvas");
  tela.width = Math.max(1, Math.round(imagem.width * escala));
  tela.height = Math.max(1, Math.round(imagem.height * escala));
  const ctx = tela.getContext("2d");
  if (!ctx) throw new Error("sem canvas");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, tela.width, tela.height);
  ctx.drawImage(imagem, 0, 0, tela.width, tela.height);
  imagem.close();
  return new Promise((ok, falhou) => tela.toBlob((b) => (b ? ok(b) : falhou(new Error("sem imagem"))), "image/jpeg", 0.86));
}

/** Fotos reais da casa ou uma do aparelho. */
export function EscolherImagem({ valor, aoMudar, permiteEnvio, erro }: { valor: Imagem; aoMudar: (i: Imagem) => void; permiteEnvio?: boolean; erro?: string }) {
  const [enviando, setEnviando] = useState(false);
  const [falha, setFalha] = useState<string | null>(null);
  const id = useId();

  async function enviar(arquivo: File) {
    setFalha(null);
    setEnviando(true);
    try {
      let corpo: Blob;
      try {
        corpo = await reduzir(arquivo);
      } catch {
        setFalha("Não conseguimos abrir esta foto. Escolha uma imagem JPG, PNG ou WebP.");
        return;
      }
      const form = new FormData();
      form.set("uso", "aviso");
      form.set("arquivo", corpo, "foto.jpg");
      const r = (await (await fetch("/api/fotos", { method: "POST", body: form })).json()) as Resultado<{ id: string; url: string }>;
      if (r.ok) aoMudar({ chave: "", envio: r.dados });
      else setFalha(r.erro);
    } catch {
      setFalha("A foto não chegou. Confira a sua internet e tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  const caixa = "relative flex aspect-square w-full flex-col items-center justify-center gap-1.5 overflow-hidden rounded-campo border-[1.5px] p-1 text-center text-[0.875rem] font-semibold leading-tight transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-anel";
  const marca = (
    <span aria-hidden className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-marrom text-creme shadow-suave">
      <Check className="size-4" strokeWidth={3} />
    </span>
  );
  const nada = !valor.chave && !valor.envio;
  return (
    <fieldset aria-describedby={falha || erro ? `${id}-erro` : undefined}>
      <legend className="mb-2 font-semibold">Foto</legend>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        <label className={cx(caixa, nada ? "border-marrom bg-bege" : "border-campo bg-branco hover:border-marrom")}>
          <input type="radio" name={`${id}-foto`} className="sr-only" checked={nada} onChange={() => aoMudar({ chave: "", envio: null })} />
          <ImageOff aria-hidden className="size-6 text-marrom" strokeWidth={1.7} />
          Sem foto
          {nada && marca}
        </label>
        {permiteEnvio && (
          <label className={cx(caixa, "border-dashed", valor.envio ? "border-marrom" : "border-campo bg-branco hover:border-marrom")}>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={enviando}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void enviar(f);
              }}
            />
            {valor.envio && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- foto enviada, servida por rota própria */}
                <img src={valor.envio.url} alt="Foto enviada" className="absolute inset-0 size-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-profundo/80 px-1 py-1.5 text-creme">Trocar a foto</span>
                {marca}
              </>
            )}
            {!valor.envio && (
              <>
                {enviando ? <LoaderCircle aria-hidden className="size-6 animate-girar text-marrom" /> : <ImagePlus aria-hidden className="size-6 text-marrom" strokeWidth={1.7} />}
                {enviando ? "Enviando..." : "Do meu aparelho"}
              </>
            )}
          </label>
        )}
        {(Object.keys(fotos) as NomeFoto[]).map((k) => (
          <label key={k} className={cx(caixa, valor.chave === k ? "border-marrom ring-3 ring-marrom" : "border-transparent hover:border-marrom")}>
            <input type="radio" name={`${id}-foto`} className="sr-only" checked={valor.chave === k} onChange={() => aoMudar({ chave: k, envio: null })} />
            <Foto foto={k} tamanhos="10rem" decorativa className="absolute inset-0" />
            <span className="sr-only">Foto da casa: {LEGENDAS[k]}</span>
            {valor.chave === k && marca}
          </label>
        ))}
      </div>
      <p className="mt-2 text-[0.9375rem] text-suave">As fotos são de cultos da Arca. {permiteEnvio && "Se enviar a sua, confira se quem aparece concorda em ser publicado."}</p>
      <MensagemErro id={`${id}-erro`}>{falha ?? erro}</MensagemErro>
    </fieldset>
  );
}
