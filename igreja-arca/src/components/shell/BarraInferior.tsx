"use client";

import { LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { linkConta } from "@/components/conta/motivos";
import { useSessao } from "@/components/sessao/ProvedorSessao";
import { LinkBotao } from "@/components/ui/Botao";
import { cx } from "@/components/ui/cx";
import { Modal } from "@/components/ui/Modal";
import { primeiroNome } from "@/lib/dominio";
import { ControleFonte } from "./Fonte";
import { ItemMenu } from "./ItemMenu";
import { ADMIN, CAMINHADA, CASA, estaEm, PERFIL, PRINCIPAIS } from "./navegacao";
import { useSair } from "./useSair";

// Letras em px de propósito: seis itens cabem em 360px; com "Letras maiores" crescem onde há espaço.
const CLASSE = "flex min-w-[44px] flex-auto flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold leading-tight tracking-[-0.02em] min-[400px]:fonte-maior:text-[12px]";

function Icone({ ativo, children }: { ativo: boolean; children: React.ReactNode }) {
  return <span className={cx("flex h-8 w-11 items-end justify-center rounded-t-full rounded-b-lg pb-1 transition-colors duration-300", ativo && "bg-marrom text-creme")}>{children}</span>;
}

export function BarraInferior() {
  const caminho = usePathname();
  const sessao = useSessao();
  const [aberto, setAberto] = useState(false);
  const { sair, saindo } = useSair();
  const fechar = () => setAberto(false);
  const foraDosCinco = !PRINCIPAIS.some((i) => estaEm(caminho, i.href));

  return (
    <>
      <nav aria-label="Principal" className="barra-inferior fixed inset-x-0 bottom-0 z-40 border-t border-bege bg-creme pb-seguro shadow-[0_-10px_30px_-18px_rgb(43_29_18/0.35)] lg:hidden">
        <div className="mx-auto flex h-(--altura-barra) max-w-xl items-stretch px-[4px]">
          {PRINCIPAIS.map((i) => {
            const ativo = estaEm(caminho, i.href);
            return (
              <Link key={i.href} href={i.href} aria-current={ativo ? "page" : undefined} className={cx(CLASSE, ativo ? "text-marrom" : "text-[#5d4634]")}>
                <Icone ativo={ativo}>
                  <i.icone aria-hidden className="size-[22px]" strokeWidth={1.8} />
                </Icone>
                {i.rotulo}
              </Link>
            );
          })}
          <button type="button" aria-haspopup="dialog" onClick={() => setAberto(true)} className={cx(CLASSE, foraDosCinco ? "text-marrom" : "text-[#5d4634]")}>
            <Icone ativo={foraDosCinco}>
              <Menu aria-hidden className="size-[22px]" strokeWidth={1.8} />
            </Icone>
            Mais
          </button>
        </div>
      </nav>

      <Modal aberto={aberto} aoFechar={fechar} titulo={sessao ? `Fique à vontade, ${primeiroNome(sessao.nome)}` : "Fique à vontade, a casa é sua"}>
        {!sessao && (
          <div className="mb-4 grid grid-cols-2 gap-2.5">
            <LinkBotao href={linkConta("/entrar", caminho)} variante="contorno" onClick={fechar}>
              Entrar
            </LinkBotao>
            <LinkBotao href={linkConta("/cadastro", caminho)} onClick={fechar}>
              Criar conta
            </LinkBotao>
          </div>
        )}
        <nav aria-label="Mais lugares da casa" className="-mx-3">
          {sessao?.papel === "admin" && <ItemMenu item={ADMIN} onClick={fechar} />}
          {[...CAMINHADA, ...CASA].map((i) => (
            <ItemMenu key={i.href} item={i} onClick={fechar} />
          ))}
          {sessao && <ItemMenu item={PERFIL} onClick={fechar} />}
        </nav>
        <div className="-mx-3 mt-2 border-t border-areia pt-2">
          <ControleFonte />
          {sessao && (
            <button
              type="button"
              disabled={saindo}
              onClick={() => {
                fechar();
                sair();
              }}
              className="flex min-h-12 w-full items-center gap-3.5 rounded-campo px-3 text-left font-semibold hover:bg-areia/25"
            >
              <LogOut aria-hidden className="size-6 text-marrom" strokeWidth={1.7} />
              Sair
            </button>
          )}
        </div>
      </Modal>
    </>
  );
}
