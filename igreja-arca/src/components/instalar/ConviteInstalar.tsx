"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { pedirInstalacao, useInstalacao } from "@/components/pwa/instalacao";
import { Botao, BotaoIcone, LinkBotao } from "@/components/ui/Botao";
import { Recipiente } from "@/components/ui/Texto";

const CHAVE = "arca_convite_instalar";
const DESCANSO = 45 * 86_400_000;

function descansando(): boolean {
  try {
    return Date.now() - Number(localStorage.getItem(CHAVE) ?? 0) < DESCANSO;
  } catch {
    return false;
  }
}

/** Convite no fim da página, sem cobrir nada. Some para quem já instalou e, se fechado, só volta em 45 dias. */
export function ConviteInstalar() {
  const i = useInstalacao();
  const [fechado, setFechado] = useState(false);
  if (!i || i.instalado || i.aparelho === "computador" || fechado || descansando()) return null;

  function fechar() {
    try {
      localStorage.setItem(CHAVE, String(Date.now()));
    } catch {
      // Sem armazenamento: fecha só desta vez.
    }
    setFechado(true);
  }

  return (
    <Recipiente className="pt-6">
      <aside aria-label="Instalar o aplicativo" className="relative flex flex-wrap items-center gap-x-5 gap-y-4 rounded-cartao border-[1.5px] border-areia py-5 pl-5 pr-14">
        {/* eslint-disable-next-line @next/next/no-img-element -- ícone do app */}
        <img src="/icons/icon-192.png" alt="" width={56} height={56} loading="lazy" className="size-14 rounded-2xl" />
        <div className="min-w-0 flex-1 basis-44">
          <h2 className="text-cartao text-marrom">Leve a Arca no bolso</h2>
          <p className="text-[0.9375rem] leading-snug text-suave">Um toque na tela do celular e você já está em casa.</p>
        </div>
        {i.podeInstalar ? (
          <Botao variante="suave" onClick={() => void pedirInstalacao()}>
            Instalar
          </Botao>
        ) : (
          <LinkBotao href="/instalar" variante="suave">
            Ver como instalar
          </LinkBotao>
        )}
        <BotaoIcone icone={X} rotulo="Agora não" onClick={fechar} className="absolute right-2 top-2 text-marrom" />
      </aside>
    </Recipiente>
  );
}
