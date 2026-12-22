"use client";

import { Check, Copy, KeyRound, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Botao, LinkBotao, type VarianteBotao } from "@/components/ui/Botao";
import { Modal } from "@/components/ui/Modal";
import { useAcao } from "@/components/ui/useAcao";
import type { Resultado } from "@/lib/dominio";
import { primeiroNome } from "@/lib/dominio";
import { horaDoInstante } from "@/lib/tempo";
import type { LinkRedefinicao } from "@/server/acoes/admin";
import { linkWhatsapp } from "./whatsapp";

/** Gera o link de senha nova e já oferece enviar. O link só aparece aqui, uma vez. */
export function LinkSenha<E>({ acao, entrada, nome, children, variante = "primario" }: { acao: (e: E) => Promise<Resultado<LinkRedefinicao>>; entrada: E; nome: string; children: React.ReactNode; variante?: VarianteBotao }) {
  const [link, setLink] = useState<LinkRedefinicao | null>(null);
  const [copiado, setCopiado] = useState<"sim" | "falhou" | null>(null);
  const gerar = useAcao(acao, {
    mensagem: false,
    aoSucesso: (d) => {
      setCopiado(null);
      setLink(d);
    },
  });
  const texto = link ? `Oi, ${primeiroNome(link.nome)}! Aqui é da Igreja Arca. Para criar a sua senha nova, toque neste link: ${link.link}\nEle vale por 1 hora e só funciona uma vez.` : "";
  const zap = link ? linkWhatsapp(link.telefone, texto) : null;

  return (
    <>
      <Botao variante={variante} tamanho="pequeno" icone={KeyRound} carregando={gerar.enviando} onClick={() => gerar.executar(entrada)}>
        {children}
        <span className="sr-only"> para {nome}</span>
      </Botao>
      <Modal aberto={!!link} aoFechar={() => setLink(null)} titulo="O link está pronto" texto={link ? `Envie agora para ${primeiroNome(link.nome)}. Vale até ${horaDoInstante(new Date(link.expiraEm))} e só funciona uma vez.` : undefined}>
        {link && (
          <>
            <p className="select-all rounded-cartao bg-bege/60 p-4 text-[0.9375rem] leading-relaxed [overflow-wrap:anywhere]" data-link-senha>
              {link.link}
            </p>
            <div className="mt-5 grid gap-2.5">
              {zap ? (
                <LinkBotao href={zap} externo tamanho="grande" icone={MessageCircle}>
                  Enviar pelo WhatsApp
                </LinkBotao>
              ) : (
                <p className="text-center text-suave">{primeiroNome(link.nome)} não tem telefone no cadastro. Copie o link e envie por outro caminho.</p>
              )}
              <Botao
                variante="suave"
                tamanho="grande"
                icone={copiado === "sim" ? Check : Copy}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(link.link);
                    setCopiado("sim");
                  } catch {
                    setCopiado("falhou");
                  }
                }}
              >
                {copiado === "sim" ? "Link copiado" : "Copiar o link"}
              </Botao>
              <p role="status" className="text-center text-[0.9375rem] text-suave">
                {copiado === "falhou" ? "Não deu para copiar sozinho. Toque no link acima, selecione e copie." : "Confira se é mesmo a pessoa certa: quem abrir este link troca a senha dela."}
              </p>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
