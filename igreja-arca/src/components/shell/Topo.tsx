"use client";

import { Bell, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { linkConta } from "@/components/conta/motivos";
import { LogoSimbolo } from "@/components/marca/Logo";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { Avatar } from "@/components/ui/Avatar";
import { LinkBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { primeiroNome, ROTULO_PAPEL } from "@/lib/dominio";
import { ControleFonte } from "./Fonte";
import { ItemMenu } from "./ItemMenu";
import { ADMIN, CAMINHADA, CASA, estaEm, PERFIL, PRINCIPAIS } from "./navegacao";
import { Suspenso } from "./Suspenso";
import { useSair } from "./useSair";

const CLASSE_ITEM = "relative inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[0.9375rem] font-semibold transition-colors hover:bg-areia/25";

function Sino({ naoLidas }: { naoLidas: number }) {
  const nome = naoLidas === 0 ? "Notificações" : naoLidas === 1 ? "Notificações: 1 nova" : `Notificações: ${naoLidas} novas`;
  return (
    <Link href="/notificacoes" aria-label={nome} title="Notificações" className="relative flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-areia/25">
      <Bell aria-hidden className="size-[1.375rem]" strokeWidth={1.8} />
      {naoLidas > 0 && (
        <span aria-hidden className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-dourado px-1 text-xs font-bold leading-none text-preto">
          {naoLidas > 9 ? "9+" : naoLidas}
        </span>
      )}
    </Link>
  );
}

export function Topo({ naoLidas }: { naoLidas: number }) {
  const sessao = useSessao();
  const caminho = usePathname();
  const [rolou, setRolou] = useState(false);
  const { sair, saindo } = useSair();

  useEffect(() => {
    const ver = () => setRolou(window.scrollY > 24);
    ver();
    window.addEventListener("scroll", ver, { passive: true });
    return () => window.removeEventListener("scroll", ver);
  }, []);

  const noMais = [...CAMINHADA, ...CASA];
  return (
    <header data-rolou={rolou} className="topo fixed inset-x-0 top-0 z-40 h-(--altura-topo)">
      <div className="mx-auto flex h-full max-w-[90rem] items-center gap-2 px-[clamp(1rem,3.5vw,2.25rem)]">
        <Link href="/" className="-ml-1 flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl pr-2" aria-label="Igreja Arca, ir para o início">
          <LogoSimbolo variante="escura" decorativa className="logo-escura h-9 w-auto lg:h-11" />
          <LogoSimbolo variante="clara" decorativa className="logo-clara h-9 w-auto lg:h-11" />
          <span className="whitespace-nowrap text-[1.0625rem] font-bold tracking-[-0.03em] lg:text-lg">Igreja Arca</span>
        </Link>

        <nav aria-label="Principal" className="mx-auto hidden items-center lg:flex">
          {PRINCIPAIS.map((i) => (
            <Link key={i.href} href={i.href} aria-current={estaEm(caminho, i.href) ? "page" : undefined} className={cx(CLASSE_ITEM, estaEm(caminho, i.href) && "after:absolute after:inset-x-3.5 after:bottom-1 after:h-[2.5px] after:rounded-full after:bg-dourado")}>
              {i.rotulo}
            </Link>
          ))}
          {CAMINHADA.map((i) => (
            <Link key={i.href} href={i.href} aria-current={estaEm(caminho, i.href) ? "page" : undefined} className={cx(CLASSE_ITEM, "max-xl:hidden fonte-maior:hidden", estaEm(caminho, i.href) && "after:absolute after:inset-x-3.5 after:bottom-1 after:h-[2.5px] after:rounded-full after:bg-dourado")}>
              {i.rotulo}
            </Link>
          ))}
          <Suspenso gatilho="Mais" seta classeBotao={cx(CLASSE_ITEM, noMais.some((i) => estaEm(caminho, i.href)) && "xl:underline xl:decoration-transparent")} classePainel="right-auto left-1/2 -ml-40">
            <div className="xl:hidden fonte-maior:block">
              {CAMINHADA.map((i) => (
                <ItemMenu key={i.href} item={i} />
              ))}
            </div>
            {CASA.map((i) => (
              <ItemMenu key={i.href} item={i} />
            ))}
            <div className="mt-2 border-t border-bege pt-2">
              <ControleFonte />
            </div>
          </Suspenso>
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0 lg:gap-2">
          {sessao ? (
            <>
              <Sino naoLidas={naoLidas} />
              <Link href="/perfil" className="flex size-11 items-center justify-center rounded-full lg:hidden">
                <Avatar nome={sessao.nome} foto={sessao.foto} tamanho="pequeno" />
                <span className="sr-only">Minha conta</span>
              </Link>
              <div className="hidden lg:block">
                <Suspenso
                  seta
                  classeBotao="flex min-h-11 items-center gap-2 rounded-full pl-1 pr-2.5 transition-colors hover:bg-areia/25"
                  gatilho={
                    <>
                      <Avatar nome={sessao.nome} foto={sessao.foto} tamanho="pequeno" />
                      <span className="sr-only">Sua conta, {primeiroNome(sessao.nome)}</span>
                    </>
                  }
                >
                  <div className="flex items-center gap-3 px-3 pb-3.5 pt-2.5">
                    <Avatar nome={sessao.nome} foto={sessao.foto} />
                    <div className="min-w-0">
                      <p className="truncate font-bold leading-snug">{sessao.nome}</p>
                      <p className="text-[0.9375rem] text-suave">{ROTULO_PAPEL[sessao.papel]}</p>
                    </div>
                  </div>
                  <ItemMenu item={PERFIL} />
                  {sessao.papel === "admin" && <ItemMenu item={ADMIN} />}
                  {sessao.papel === "lider" && CASA[0] && <ItemMenu item={{ ...CASA[0], texto: "Escalas e tarefas da sua equipe" }} />}
                  <button type="button" onClick={sair} disabled={saindo} className="flex min-h-12 w-full items-center gap-3.5 rounded-campo px-3 text-left font-semibold transition-colors hover:bg-areia/25">
                    <LogOut aria-hidden className="size-6 text-marrom" strokeWidth={1.7} />
                    {saindo ? "Saindo..." : "Sair"}
                  </button>
                </Suspenso>
              </div>
            </>
          ) : (
            <>
              <Link href={linkConta("/entrar", caminho)} className={CLASSE_ITEM}>
                Entrar
              </Link>
              <LinkBotao href={linkConta("/cadastro", caminho)} tamanho="pequeno" variante="suave" className="whitespace-nowrap max-sm:hidden max-xl:fonte-maior:hidden">
                Fazer parte
              </LinkBotao>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
