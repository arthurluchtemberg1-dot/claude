import { ArrowRight, Pin } from "lucide-react";
import Link from "next/link";
import { LinkBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { Foto } from "@/components/ui/Foto";
import { Selo, SeloExemplo } from "@/components/ui/Selo";
import { Secao } from "@/components/ui/Texto";
import { ROTULO_CATEGORIA_AVISO } from "@/lib/dominio";
import { fotos, type NomeFoto } from "@/lib/fotos";
import { formatarDataHora, horaDoInstante, MESES_CURTOS, partesSP } from "@/lib/tempo";
import type { Aviso } from "@/server/avisos";

function Imagem({ aviso, className }: { aviso: Aviso; className?: string }) {
  if (aviso.fotoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- foto enviada pelo painel, servida por rota própria
    return <img src={aviso.fotoUrl} alt="" loading="lazy" decoding="async" className={cx("size-full object-cover", className)} />;
  }
  return <Foto foto={fotos[aviso.imagemChave as NomeFoto] ?? fotos.igreja} corte="faixa" decorativa tamanhos="(min-width: 64rem) 44rem, 100vw" className={className} />;
}

/** O aviso principal com foto; os outros em linhas, com a data em destaque. */
export function AvisosRecentes({ avisos }: { avisos: Aviso[] }) {
  const [principal, ...resto] = avisos;
  // Depois do principal, na ordem em que vão acontecer; recados sem data ficam no fim.
  const outros = resto.sort((a, b) => (a.eventoEm?.getTime() ?? Infinity) - (b.eventoEm?.getTime() ?? Infinity));
  return (
    <Secao
      id="avisos"
      tom="bege"
      arco
      titulo="O que vem por aí"
      acao={
        principal && (
          <LinkBotao href="/avisos" variante="texto">
            Ver todos os avisos
          </LinkBotao>
        )
      }
    >
      {!principal ? (
        <p className="max-w-[46ch] text-guia text-marrom">Sem novidades por enquanto. Quando a liderança publicar um aviso, você fica sabendo por aqui.</p>
      ) : (
        <div className={cx("grid gap-x-14 gap-y-6", outros.length > 0 && "lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]")}>
          <Link href={`/avisos/${principal.id}`} className="tom-escuro group arco-baixo relative isolate flex min-h-[27rem] flex-col justify-end overflow-hidden bg-profundo p-6 sm:min-h-[32rem] sm:p-9">
            <Imagem aviso={principal} className="absolute inset-0 -z-10 transition-transform duration-700 ease-casa group-hover:scale-[1.03]" />
            <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-profundo via-profundo/65 via-45% to-profundo/5" />
            <span className="flex flex-wrap items-center gap-2">
              <Selo tom="claro" icone={principal.fixado ? Pin : undefined}>
                {ROTULO_CATEGORIA_AVISO[principal.categoria]}
              </Selo>
            </span>
            <span className="mt-4 block max-w-[20ch] text-titulo">{principal.titulo}</span>
            {principal.eventoEm && <span className="mt-3 block font-semibold first-letter:uppercase">{formatarDataHora(principal.eventoEm)}</span>}
            <span className="mt-2 line-clamp-2 max-w-[56ch] font-medium">{principal.texto}</span>
            {principal.exemplo && <SeloExemplo className="mt-3" />}
          </Link>
          {outros.length > 0 && (
            <ul className="divide-y-[1.5px] divide-areia self-center">
              {outros.map((a) => {
                const d = a.eventoEm && partesSP(a.eventoEm);
                return (
                  <li key={a.id}>
                    <Link href={`/avisos/${a.id}`} className="group flex items-center gap-5 py-5">
                      <span aria-hidden className="flex h-24 w-18 shrink-0 flex-col items-center justify-end overflow-hidden rounded-[2.25rem_2.25rem_0.75rem_0.75rem] bg-creme pb-3 text-marrom">
                        {d ? (
                          <>
                            <span className="text-[1.75rem] font-extrabold leading-none tracking-[-0.05em] tabular-nums">{d.dia}</span>
                            <span className="text-[0.9375rem] font-semibold leading-tight">{MESES_CURTOS[d.mes - 1]}</span>
                          </>
                        ) : (
                          <ArrowRight className="mb-2 size-6" strokeWidth={1.7} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-cartao text-marrom underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-dourado">{a.titulo}</span>
                        <span className="mt-1 block text-[0.9375rem] text-marrom">
                          {ROTULO_CATEGORIA_AVISO[a.categoria]}
                          {a.eventoEm && `, às ${horaDoInstante(a.eventoEm)}`}
                          {a.eventoEm && <span className="sr-only">, {formatarDataHora(a.eventoEm)}</span>}
                        </span>
                        {a.exemplo && <SeloExemplo className="mt-1 text-marrom!" />}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </Secao>
  );
}
