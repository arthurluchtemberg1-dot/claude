import { MapPin, MessageCircle, Smartphone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/marca/Logo";
import { LinkBotao } from "@/components/ui/Botao";
import { IconeInstagram } from "@/components/ui/IconeInstagram";
import { Recipiente } from "@/components/ui/Texto";
import { formatarHora, nomeDiaSemana } from "@/lib/tempo";
import { obterConfig, TEXTO_ENDERECO_PENDENTE, urlComoChegar, urlWhatsapp } from "@/server/config";
import { listarCultos } from "@/server/cultos";
import { CAMINHADA, CASA, PRINCIPAIS } from "./navegacao";

const CLASSE_LINK = "inline-flex min-h-11 items-center gap-2.5 underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors hover:decoration-dourado";

export async function Rodape() {
  const [cfg, cultos] = await Promise.all([obterConfig(), listarCultos()]);
  const mapa = urlComoChegar(cfg);
  const zap = urlWhatsapp(cfg, "Oi! Vim pelo app da Igreja Arca.");
  // Semana começando na segunda, como a gente fala; domingo fecha.
  const horarios = [...cultos].sort((a, b) => ((a.diaSemana + 6) % 7) - ((b.diaSemana + 6) % 7) || a.hora.localeCompare(b.hora));

  return (
    <footer className="tom-escuro arco-baixo-reto mt-16 bg-profundo pb-[calc(var(--altura-barra)+env(safe-area-inset-bottom,0px))] sm:mt-24">
      <Recipiente className="pb-10 pt-20 sm:pt-28">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.1fr_1.2fr_1fr] lg:gap-16">
          <div className="md:max-lg:col-span-2">
            <Logo variante="clara" className="-ml-2 w-40" />
            <p className="mt-5 max-w-[26ch] text-guia font-medium leading-snug">{cfg.fraseDaCasa}</p>
          </div>

          <div>
            <h2 className="text-cartao">Nossos encontros</h2>
            <ul className="mt-3 divide-y divide-linha">
              {horarios.map((c) => (
                <li key={c.id} className="flex items-baseline justify-between gap-4 py-3">
                  <span>
                    <span className="block font-semibold leading-snug">{nomeDiaSemana(c.diaSemana)}</span>
                    <span className="text-[0.9375rem] text-suave">{c.nome}</span>
                  </span>
                  <span className="text-xl font-bold tracking-[-0.03em] tabular-nums">{formatarHora(c.hora)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-cartao">Venha nos ver</h2>
            <address className="mt-4 not-italic">
              <p className="flex items-start gap-2.5">
                <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-dourado" strokeWidth={1.8} />
                <span>
                  {cfg.endereco || TEXTO_ENDERECO_PENDENTE}
                  {cfg.endereco && cfg.enderecoComplemento && <span className="block text-suave">{cfg.enderecoComplemento}</span>}
                </span>
              </p>
              {mapa && (
                <LinkBotao href={mapa} externo variante="claro" tamanho="pequeno" className="mt-4">
                  Como chegar
                </LinkBotao>
              )}
              <ul className="mt-3">
                {cfg.instagram && (
                  <li>
                    <a href={`https://www.instagram.com/${encodeURIComponent(cfg.instagram)}/`} target="_blank" rel="noopener noreferrer" className={CLASSE_LINK}>
                      <IconeInstagram className="size-5 text-dourado" />@{cfg.instagram}
                    </a>
                  </li>
                )}
                {zap && (
                  <li>
                    <a href={zap} target="_blank" rel="noopener noreferrer" className={CLASSE_LINK}>
                      <MessageCircle aria-hidden className="size-5 text-dourado" strokeWidth={1.8} />
                      Falar pelo WhatsApp
                    </a>
                  </li>
                )}
                <li>
                  <Link href="/instalar" className={CLASSE_LINK}>
                    <Smartphone aria-hidden className="size-5 text-dourado" strokeWidth={1.8} />
                    Instale o app
                  </Link>
                </li>
              </ul>
            </address>
          </div>
        </div>

        <nav aria-label="Rodapé" className="mt-12 flex flex-wrap gap-x-6 border-t border-linha pt-5 text-[0.9375rem]">
          {[...PRINCIPAIS.slice(1), ...CAMINHADA, ...CASA.slice(0, 2), { href: "/privacidade", rotulo: "Privacidade" }].map((i) => (
            <Link key={i.href} href={i.href} className={CLASSE_LINK}>
              {i.rotulo}
            </Link>
          ))}
        </nav>
      </Recipiente>
    </footer>
  );
}
