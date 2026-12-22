import Link from "next/link";
import type { ReactNode } from "react";
import { CabecalhoPagina, IconeInstagram, LinkBotao, Recipiente } from "@/components/ui";
import { obterConfig, urlWhatsapp } from "@/server/config";
import { emailConfigurado } from "@/server/email";
import { atorAtual } from "@/server/sessao";

export const metadata = { title: "Privacidade", description: "O que o app da Igreja Arca guarda, quem pode ver e como você corrige, baixa ou apaga os seus dados." };

const RESUMO = [
  ["Pouco e com motivo", "Guardamos o que ajuda a igreja a te conhecer, te receber e falar com você."],
  ["Nada à venda", "Não vendemos dados, não mostramos anúncios e não usamos rastreadores."],
  ["Você decide", "Dá para ver, corrigir, baixar e apagar tudo na sua conta, sem pedir para ninguém."],
] as const;

/** Quem vê o quê. Precisa acompanhar as regras de src/server. */
const QUEM_VE: { oque: string; quem: string }[] = [
  { oque: "Telefone, e-mail e nascimento", quem: "Você e os administradores." },
  { oque: "Foto do perfil", quem: "Quem tem conta no app." },
  { oque: "Presença nos cultos e eventos, acompanhantes e crianças", quem: "Você e os administradores. As crianças entram só como número, sem nome." },
  { oque: "Pedido de oração público", quem: "Qualquer pessoa. Quem não entrou na conta vê só o seu primeiro nome." },
  { oque: "Pedido de oração reservado", quem: "Você, os líderes, os administradores e a equipe de intercessão, formada por membros." },
  { oque: "Testemunho", quem: "Antes da aprovação, você e os administradores. Depois, qualquer pessoa, com o nome que você escolheu mostrar." },
  { oque: "O que você envia como anônimo", quem: "O texto aparece sem o seu nome. Os administradores sabem quem enviou, para poder cuidar." },
  { oque: "Inscrição para servir e pedidos à liderança", quem: "Você e os administradores." },
  { oque: "Escala de quem serve", quem: "O seu nome, a sua foto e a sua função aparecem para membros, voluntários, líderes e administradores." },
];

function Bloco({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="border-t-[1.5px] border-areia pt-9">
      <h2 id={`${id}-t`} className="text-secao text-marrom">
        {titulo}
      </h2>
      <div className="mt-4 space-y-4 text-[1.0625rem] leading-relaxed">{children}</div>
    </section>
  );
}
const LINK = "font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-4";

export default async function Pagina() {
  const [cfg, eu] = await Promise.all([obterConfig(), atorAtual()]);
  const zap = urlWhatsapp(cfg, "Oi! Tenho uma dúvida sobre os meus dados no app da Arca.");
  const temContato = !!(cfg.emailContato || zap);
  const indice = [
    ["guardamos", "O que guardamos"],
    ["uso", "Para que usamos"],
    ["quem-ve", "Quem pode ver"],
    ["aparelho", "O que fica no seu aparelho"],
    ["cuidado", "Como protegemos"],
    ["direitos", "O que você pode fazer"],
    ["exclusao", "Quando você exclui a conta"],
    ["contato", "Fale com a gente"],
  ] as const;

  return (
    <>
      <CabecalhoPagina forma="simples" titulo="Como cuidamos dos seus dados" texto="Quem confia a própria história a uma casa espera cuidado. Aqui está, em palavras simples, o que este app faz com o que você conta." />

      <Recipiente className="pt-10 sm:pt-14">
        <ul className="grid gap-8 rounded-cartao bg-bege p-6 sm:p-10 md:grid-cols-3 md:gap-10">
          {RESUMO.map(([titulo, texto]) => (
            <li key={titulo}>
              <p className="text-cartao text-marrom">{titulo}</p>
              <p className="mt-1.5">{texto}</p>
            </li>
          ))}
        </ul>
      </Recipiente>

      <Recipiente className="grid gap-12 py-14 lg:grid-cols-[17rem_minmax(0,46rem)] lg:gap-20 lg:py-20">
        <nav aria-label="Nesta página" className="lg:sticky lg:top-28 lg:self-start">
          <ul className="flex flex-col">
            {indice.map(([id, rotulo]) => (
              <li key={id}>
                <a href={`#${id}`} className="flex min-h-11 items-center font-semibold text-marrom hover:underline">
                  {rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-12">
          <Bloco id="guardamos" titulo="O que guardamos">
            <p>
              <strong>No cadastro:</strong> nome, e-mail, telefone e senha. Se você quiser contar, também a data de nascimento, como conheceu a Arca, se já é membro, se já foi batizado e quais ministérios chamam a sua atenção.
            </p>
            <p>
              <strong>No dia a dia:</strong> presenças confirmadas, quantas pessoas e crianças vêm com você, pedidos de oração, comentários, testemunhos, inscrições para servir, escalas, passos da trilha, pedidos à liderança, a sua foto e os avisos que o app te envia.
            </p>
            <p>
              <strong>Para manter a sua conta segura:</strong> quando você entrou, o tipo de navegador que usou e, nas tentativas de criar conta, entrar ou recuperar a senha, o e-mail digitado e o endereço de internet do aparelho.
            </p>
            <p>Pedidos de oração, testemunhos e conversas falam de fé e, às vezes, de saúde e de família. A lei trata isso como dado sensível, e nós também. Conte só o que você se sentir à vontade para contar.</p>
          </Bloco>

          <Bloco id="uso" titulo="Para que usamos">
            <p>Para receber você nos cultos, orar pelos pedidos, publicar os testemunhos que você enviou, organizar quem serve e falar com você quando você pede. Fazemos isso com a autorização que você dá ao criar a conta.</p>
            <p>Os dados ficam no banco de dados que a igreja contrata para o app funcionar. {emailConfigurado() ? "Para enviar o link de nova senha, usamos um serviço de e-mail chamado Resend, que recebe o seu nome e o seu e-mail só para essa entrega." : "Quando você pede uma nova senha, a liderança vê o seu pedido e te envia o link pelo WhatsApp."}</p>
            <p>Links para o Instagram, o WhatsApp e o mapa levam você para fora do app. Lá valem as regras de cada um deles.</p>
          </Bloco>

          <Bloco id="quem-ve" titulo="Quem pode ver">
            <dl className="divide-y-[1.5px] divide-bege border-y-[1.5px] border-bege">
              {QUEM_VE.map((l) => (
                <div key={l.oque} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[1fr_1.25fr]">
                  <dt className="font-bold">{l.oque}</dt>
                  <dd className="text-suave">{l.quem}</dd>
                </div>
              ))}
            </dl>
            <p>Os administradores também podem baixar listas para organizar a igreja, como a de presença de um culto. Essas cópias ficam sob a responsabilidade deles.</p>
          </Bloco>

          <Bloco id="aparelho" titulo="O que fica no seu aparelho">
            <p>Um cookie mantém você conectado por até 30 dias, e outro lembra se você prefere letras maiores. O aparelho também guarda pequenas preferências, como a de já ter instalado o app, e uma cópia de telas visitadas para abrir mais rápido. Nada disso serve para te seguir em outros sites.</p>
            <p>Ao sair da conta, apagamos deste aparelho o cookie de acesso e as cópias guardadas.</p>
          </Bloco>

          <Bloco id="cuidado" titulo="Como protegemos">
            <p>A sua senha nunca é guardada como você digitou: fica embaralhada de um jeito que nem os administradores conseguem ler. As fotos são regravadas ao chegar, e informações escondidas nelas, como o local onde foram tiradas, são descartadas.</p>
            <p>Cada tela confere no servidor quem está pedindo antes de mostrar qualquer coisa. Nenhum sistema é perfeito. Se notar algo estranho na sua conta, troque a senha e avise a liderança.</p>
          </Bloco>

          <Bloco id="direitos" titulo="O que você pode fazer">
            <p>A Lei Geral de Proteção de Dados (LGPD) garante, e o app já traz pronto na sua conta:</p>
            <ul className="list-disc space-y-2 pl-6 marker:text-dourado">
              <li>ver e corrigir o seu perfil;</li>
              <li>baixar uma cópia do seu perfil e do que você registrou;</li>
              <li>apagar um pedido de oração ou um testemunho seu;</li>
              <li>excluir a conta e, com isso, retirar a autorização que você deu.</li>
            </ul>
            <LinkBotao href={eu ? "/perfil#conta" : "/entrar?voltar=%2Fperfil%23conta"} className="mt-2">
              {eu ? "Abrir a minha conta" : "Entrar na minha conta"}
            </LinkBotao>
          </Bloco>

          <Bloco id="exclusao" titulo="Quando você exclui a conta">
            <p>Na mesma hora, apagamos o seu perfil, a sua foto, as presenças, os pedidos, os comentários, os testemunhos, as inscrições, as escalas, os pedidos à liderança e os avisos do app que citavam o seu nome, inclusive os que a liderança já tinha recebido. Você sai de todos os aparelhos, e não dá para desfazer.</p>
            <p>Só o app não alcança o que já saiu dele, como uma lista que um administrador tenha baixado antes. Se quiser que ela também seja apagada, peça à liderança.</p>
          </Bloco>

          <Bloco id="contato" titulo="Fale com a gente">
            <p>Ficou com alguma dúvida ou quer pedir algo que o app não faz sozinho? Fale com a liderança da Igreja Arca.</p>
            <ul className="space-y-1">
              {cfg.emailContato && (
                <li>
                  E-mail:{" "}
                  <a href={`mailto:${cfg.emailContato}`} className={LINK}>
                    {cfg.emailContato}
                  </a>
                </li>
              )}
              {zap && (
                <li>
                  <a href={zap} target="_blank" rel="noopener noreferrer" className={LINK}>
                    Conversar pelo WhatsApp<span className="sr-only"> (abre em outra janela)</span>
                  </a>
                </li>
              )}
              {cfg.instagram && (
                <li>
                  <a href={`https://www.instagram.com/${cfg.instagram}/`} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 ${LINK}`}>
                    <IconeInstagram className="size-5 shrink-0" />@{cfg.instagram}
                    <span className="sr-only"> (abre em outra janela)</span>
                  </a>
                </li>
              )}
            </ul>
            {!temContato && (
              <p className="border-l-[3px] border-dourado pl-4">
                E-mail e WhatsApp para privacidade: configure no painel.
                {eu?.papel === "admin" && (
                  <>
                    {" "}
                    <Link href="/admin/configuracoes" className={LINK}>
                      Abrir as configurações
                    </Link>
                  </>
                )}
              </p>
            )}
          </Bloco>
        </div>
      </Recipiente>
    </>
  );
}
