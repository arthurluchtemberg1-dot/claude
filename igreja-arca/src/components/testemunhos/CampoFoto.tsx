"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Botao, classesBotao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/Campo";
import { cx } from "@/components/ui/cx";
import { reduzirFoto } from "./reduzirFoto";

/** Escolha de foto com prévia. A foto só sai do aparelho quando a pessoa envia o formulário. */
export function CampoFoto({ rotulo, ajuda, erro, aoMudar }: { rotulo: string; ajuda: string; erro?: string | null; aoMudar: (foto: Blob | null) => void }) {
  const id = useId();
  const campo = useRef<HTMLInputElement>(null);
  const [previa, setPrevia] = useState<string | null>(null);
  const [preparando, setPreparando] = useState(false);
  const [problema, setProblema] = useState<string | null>(null);

  useEffect(() => () => void (previa && URL.revokeObjectURL(previa)), [previa]);

  async function escolher(arquivo: File | undefined) {
    if (!arquivo) return;
    setProblema(null);
    setPreparando(true);
    try {
      const foto = await reduzirFoto(arquivo);
      setPrevia(URL.createObjectURL(foto));
      aoMudar(foto);
    } catch (e) {
      setProblema(e instanceof Error ? e.message : "Não conseguimos abrir esta foto.");
      setPrevia(null);
      aoMudar(null);
    } finally {
      setPreparando(false);
      if (campo.current) campo.current.value = "";
    }
  }
  function tirar() {
    setPrevia(null);
    aoMudar(null);
    campo.current?.focus();
  }
  const msg = problema ?? erro;

  return (
    <div>
      <p id={`${id}-r`} className="mb-1.5 font-semibold leading-snug">
        {rotulo} <span className="font-normal text-suave">(opcional)</span>
      </p>
      <div className={cx("flex flex-wrap items-center gap-4 rounded-campo border-[1.5px] border-dashed p-4", msg ? "border-alerta" : "border-campo")}>
        {previa && (
          // eslint-disable-next-line @next/next/no-img-element -- prévia local, ainda no aparelho
          <img src={previa} alt="Prévia da foto escolhida" className="h-32 max-w-full rounded-xl object-cover" />
        )}
        <div className="flex flex-wrap gap-2.5">
          <input ref={campo} id={id} name="fotoId" type="file" accept="image/*" aria-describedby={`${id}-a${msg ? ` ${id}-e` : ""}`} className="peer sr-only" onChange={(e) => void escolher(e.target.files?.[0])} />
          <label htmlFor={id} className={cx(classesBotao({ variante: "suave", tamanho: "pequeno" }), "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-anel")}>
            <ImagePlus aria-hidden className="size-5" strokeWidth={1.8} />
            {preparando ? "Preparando..." : previa ? "Trocar foto" : "Escolher uma foto"}
          </label>
          {previa && (
            <Botao variante="texto" tamanho="pequeno" icone={Trash2} onClick={tirar}>
              Tirar
            </Botao>
          )}
        </div>
      </div>
      <p id={`${id}-a`} className="mt-1.5 text-[0.9375rem] leading-snug text-suave">
        {ajuda}
      </p>
      <div role="alert">
        <MensagemErro id={`${id}-e`}>{msg}</MensagemErro>
      </div>
    </div>
  );
}
