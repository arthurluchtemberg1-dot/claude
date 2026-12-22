"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui/cx";
import { videoHero } from "@/lib/fotos";
import e from "./inicio.module.css";

interface Conexao {
  saveData?: boolean;
  effectiveType?: string;
}

/** Só baixa o vídeo quando ele não pesa: sem economia de dados, internet boa e movimento permitido. */
function podeTocar(): boolean {
  const c = (navigator as Navigator & { connection?: Conexao }).connection;
  if (c?.saveData || (c?.effectiveType && c.effectiveType !== "4g")) return false;
  return navigator.onLine && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !window.matchMedia("(prefers-reduced-data: reduce)").matches;
}

// A porta abre uma vez por visita; voltar para o início não repete a cena.
let jaAbriu = false;

/** Vídeo do culto, com a foto por baixo o tempo todo. */
export function VideoHero() {
  const [abrindo] = useState(() => !jaAbriu);
  const [fonte, setFonte] = useState<"mobile" | "desktop" | null>(null);
  const [tocando, setTocando] = useState(false);
  const [apareceu, setApareceu] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const pausadoPelaPessoa = useRef(false);

  useEffect(() => {
    jaAbriu = true;
    if (!podeTocar()) return;
    // Espera a tela ficar pronta: a foto e o texto vêm antes do vídeo.
    const t = window.setTimeout(() => setFonte(window.matchMedia("(min-width: 64rem)").matches ? "desktop" : "mobile"), 900);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // Fora da tela o vídeo descansa, para não gastar bateria.
    const olho = new IntersectionObserver(([alvo]) => {
      if (!alvo?.isIntersecting) v.pause();
      else if (!pausadoPelaPessoa.current) v.play().catch(() => undefined);
    });
    olho.observe(v);
    return () => olho.disconnect();
  }, [fonte]);

  function alternar() {
    const v = video.current;
    if (!v) return;
    pausadoPelaPessoa.current = !v.paused;
    if (v.paused) v.play().catch(() => undefined);
    else v.pause();
  }

  return (
    <>
      {/* Celular e tablet: a cena ocupa o alto da tela, com os braços e a cabeça livres, e se desfaz no marrom onde o texto começa.
          Computador: o vídeo vira o ambiente da casa inteira; a foto nítida fica no arco (HeroCasa). */}
      <div className={cx("absolute inset-x-0 top-0 -z-10 h-[min(66svh,133vw)] overflow-hidden lg:h-full", abrindo && e.abrir)}>
        <picture>
          <source media="(min-width: 64rem)" srcSet={videoHero.desktop.poster} type="image/webp" />
          <source srcSet={videoHero.mobile.poster} type="image/webp" />
          <img src={videoHero.mobile.posterJpg} alt="Homem visto de costas, de braços abertos em adoração durante o culto da Arca" fetchPriority="high" decoding="sync" className="absolute inset-0 size-full object-cover object-top lg:object-center" />
        </picture>
        {fonte && (
          <video
            ref={video}
            key={fonte}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            aria-hidden
            tabIndex={-1}
            src={videoHero[fonte].src}
            onPlaying={() => {
              setApareceu(true);
              setTocando(true);
            }}
            onPause={() => setTocando(false)}
            className={cx("absolute inset-0 size-full object-cover object-top transition-opacity duration-1000 lg:object-center", apareceu ? "opacity-100" : "opacity-0")}
          />
        )}
        <span aria-hidden className="absolute -inset-px bg-linear-to-t from-profundo from-6% via-profundo/72 via-34% to-transparent to-64% fonte-maior:via-profundo/78 fonte-maior:via-46% fonte-maior:to-80% lg:hidden" />
        <span aria-hidden className="absolute inset-0 bg-profundo/66 max-lg:hidden" />
        <span aria-hidden className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-preto/55 to-transparent" />
      </div>
      {/* Cobre a emenda de um pixel entre a cena e o marrom. */}
      <span aria-hidden className="absolute inset-x-0 top-[calc(min(66svh,133vw)-4px)] -z-10 h-2 bg-profundo lg:hidden" />
      {apareceu && (
        <button
          type="button"
          onClick={alternar}
          aria-label={tocando ? "Pausar o vídeo de fundo" : "Tocar o vídeo de fundo"}
          className="absolute right-[clamp(1rem,3.5vw,2.25rem)] top-[calc(var(--altura-topo)+0.75rem)] flex size-11 items-center justify-center rounded-full border-[1.5px] border-creme/40 bg-preto/35 transition-colors hover:bg-preto/60"
        >
          {tocando ? <Pause aria-hidden className="size-4.5" strokeWidth={1.9} /> : <Play aria-hidden className="size-4.5" strokeWidth={1.9} />}
        </button>
      )}
    </>
  );
}
