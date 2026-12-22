"use client";

import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Botao, LinkBotao } from "@/components/ui/Botao";
import { CampoTexto, MensagemErro } from "@/components/ui/Campo";
import { Formulario } from "@/components/ui/Formulario";
import { useAcao } from "@/components/ui/useAcao";
import { acaoPedirRedefinicao } from "@/server/acoes/conta";

export function FormularioRecuperar() {
  const [resposta, setResposta] = useState<string | null>(null);
  const aviso = useRef<HTMLDivElement>(null);
  const { executar, enviando, erro, campos } = useAcao(acaoPedirRedefinicao, {
    mensagem: false,
    toastErro: false,
    aoSucesso: (_, m) => setResposta(m ?? "Recebemos o seu pedido."),
  });

  useEffect(() => {
    if (resposta) aviso.current?.focus();
  }, [resposta]);

  if (resposta) {
    return (
      <div ref={aviso} tabIndex={-1} className="animate-surgir outline-none">
        <div className="arco-baixo bg-bege px-6 pb-7 pt-10 text-center">
          <MailCheck aria-hidden className="mx-auto size-10 text-marrom" strokeWidth={1.4} />
          <h2 className="mt-4 text-secao text-marrom">Pedido recebido</h2>
          <p className="mt-2.5">{resposta}</p>
          <p className="mt-3 text-[0.9375rem] text-[#5d4634]">O link vale por uma hora e só pode ser usado uma vez.</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkBotao href="/entrar">Voltar para entrar</LinkBotao>
          <Botao variante="texto" onClick={() => setResposta(null)}>
            Usar outro e-mail
          </Botao>
        </div>
      </div>
    );
  }

  return (
    <Formulario erros={campos} className="space-y-6" aoEnviar={(d) => executar({ email: String(d.get("email")) })}>
      <CampoTexto rotulo="E-mail" nome="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required erro={campos.email} />
      <div role="alert">
        <MensagemErro>{erro && !campos.email ? erro : null}</MensagemErro>
      </div>
      <Botao type="submit" tamanho="grande" largo carregando={enviando}>
        {enviando ? "Enviando..." : "Quero uma senha nova"}
      </Botao>
      <p className="text-center">
        <Link href="/entrar" className="inline-flex min-h-11 items-center font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-4">
          Lembrei, quero entrar
        </Link>
      </p>
    </Formulario>
  );
}
