"use client";

import { ArrowRight, RotateCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { useAgora } from "@/components/ui/ContagemRegressiva";
import { versiculoDoDia } from "@/lib/versiculos";
import { TELAS_PUBLICAS } from "./rotas";

interface Guardada {
  caminho: string;
  rotulo: string;
}

async function telasGuardadas(): Promise<Guardada[]> {
  if (!("caches" in window)) return [];
  const achadas = new Map<string, Guardada>();
  for (const nome of await caches.keys()) {
    if (!nome.startsWith("arca-paginas-")) continue;
    const cache = await caches.open(nome);
    for (const req of await cache.keys()) {
      const caminho = new URL(req.url).pathname;
      const tela = TELAS_PUBLICAS.find((t) => t.padrao.test(caminho));
      if (!tela) continue;
      // Histórias e avisos aparecem pelo próprio título.
      const titulo = /^\/(testemunhos|avisos|servir)\/./.test(caminho) ? (await (await cache.match(req))?.text())?.match(/<title>([^<|]+)/)?.[1]?.trim() : undefined;
      const texto = titulo && new DOMParser().parseFromString(titulo, "text/html").documentElement.textContent;
      achadas.set(caminho, { caminho, rotulo: texto || tela.rotulo });
    }
  }
  return [...achadas.values()].sort((a, b) => a.caminho.localeCompare(b.caminho));
}

/** Sem internet a casa continua de pé: o que ficou guardado, uma palavra e o caminho de volta. */
export function SemInternet({ agora }: { agora: Date }) {
  const [telas, setTelas] = useState<Guardada[] | null>(null);
  const v = versiculoDoDia(new Date(useAgora(agora)));

  useEffect(() => {
    let vivo = true;
    telasGuardadas()
      .then((t) => vivo && setTelas(t))
      .catch(() => vivo && setTelas([]));
    const voltou = () => window.location.reload();
    window.addEventListener("online", voltou);
    return () => {
      vivo = false;
      window.removeEventListener("online", voltou);
    };
  }, []);

  return (
    <div className="grid gap-x-20 gap-y-12 lg:grid-cols-2">
      <div>
        <h2 className="text-secao text-marrom">Dá para ver mesmo assim</h2>
        {telas && telas.length === 0 ? (
          <p className="mt-3 max-w-[44ch] text-suave">Ainda não há nenhuma tela guardada neste aparelho. Com internet, cada página que você visita fica salva para uma hora como esta.</p>
        ) : (
          <ul className="mt-4 border-t-[1.5px] border-areia">
            {telas?.map((t) => (
              <li key={t.caminho} className="border-b-[1.5px] border-areia">
                {/* Navegação completa de propósito: é ela que o service worker responde sem internet. */}
                <a href={t.caminho} className="group flex min-h-14 items-center justify-between gap-4 py-3 text-cartao text-marrom">
                  {t.rotulo}
                  <ArrowRight aria-hidden className="size-5 shrink-0 transition-transform duration-200 ease-casa group-hover:translate-x-1" strokeWidth={1.8} />
                </a>
              </li>
            ))}
          </ul>
        )}
        <Botao icone={RotateCw} className="mt-7" onClick={() => window.location.reload()}>
          Tentar de novo
        </Botao>
      </div>
      <figure className="self-start border-l-2 border-dourado pl-6 sm:pl-8">
        <blockquote className="max-w-[24ch] text-secao text-marrom">{v.texto}</blockquote>
        <figcaption className="mt-4 text-suave">
          {v.referencia} ({v.fonte})
        </figcaption>
      </figure>
    </div>
  );
}
