"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Botao } from "@/components/ui/Botao";
import { CampoMarcacao, CampoSelecao, CampoSenha, CampoTexto, GrupoMarcacao, GrupoRadio, MensagemErro, type Opcao } from "@/components/ui/Campo";
import { cx } from "@/components/ui/cx";
import { Formulario } from "@/components/ui/Formulario";
import { useAcao } from "@/components/ui/useAcao";
import { COMO_CONHECEU } from "@/lib/dominio";
import { acaoCadastrar } from "@/server/acoes/conta";
import { formatarTelefone } from "./telefone";

type Erros = Record<string, string>;
const PRIMEIRA_PARTE = ["nome", "email", "telefone", "senha"];
const SIM_NAO: Opcao[] = [
  { valor: "sim", rotulo: "Sim" },
  { valor: "nao", rotulo: "Ainda não" },
];

/** Conferência rápida antes de virar a página; o servidor confere tudo de novo. */
function conferirPrimeira(d: FormData): Erros {
  const e: Erros = {};
  const nome = String(d.get("nome")).trim();
  const senha = String(d.get("senha"));
  if (!nome) e.nome = "Como podemos te chamar?";
  else if (nome.split(/\s+/).length < 2) e.nome = "Escreva nome e sobrenome, por favor.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.get("email")).trim())) e.email = "Este e-mail não parece completo. Confere pra gente?";
  const digitos = String(d.get("telefone")).replace(/\D/g, "").length;
  if (digitos < 10 || digitos > 13) e.telefone = "Informe um telefone com DDD, por exemplo (11) 91234-5678.";
  if (senha.length < 8) e.senha = "A senha precisa ter pelo menos 8 caracteres.";
  else if (!/[A-Za-zÀ-ÿ]/.test(senha) || !/\d/.test(senha)) e.senha = "Use letras e números na senha.";
  return e;
}

export function FormularioCadastro({ destino, ministerios, hoje, linkEntrar }: { destino: string; ministerios: Opcao[]; hoje: string; linkEntrar: string }) {
  const router = useRouter();
  const [parte, setParte] = useState<1 | 2>(1);
  const [locais, setLocais] = useState<Erros>({});
  const tituloParte = useRef<HTMLHeadingElement>(null);

  const { executar, enviando, erro, campos, limparErros } = useAcao(acaoCadastrar, {
    toastErro: false,
    aoSucesso: () => router.replace(destino),
    aoErro: (_, c) => {
      if (Object.keys(c).some((k) => PRIMEIRA_PARTE.includes(k))) setParte(1);
    },
  });
  const erros = Object.keys(locais).length ? locais : campos;

  function irPara(p: 1 | 2) {
    flushSync(() => setParte(p));
    tituloParte.current?.focus();
    tituloParte.current?.scrollIntoView({ block: "center" });
  }

  function enviar(d: FormData) {
    const daPrimeira = conferirPrimeira(d);
    if (Object.keys(daPrimeira).length) {
      setParte(1);
      setLocais(daPrimeira);
      return;
    }
    setLocais({});
    if (parte === 1) {
      limparErros();
      irPara(2);
      return;
    }
    if (d.get("consentimento") !== "on") {
      setLocais({ consentimento: "Precisamos da sua autorização para guardar seus dados com cuidado." });
      return;
    }
    executar({
      nome: String(d.get("nome")),
      email: String(d.get("email")),
      telefone: String(d.get("telefone")),
      senha: String(d.get("senha")),
      nascimento: String(d.get("nascimento") ?? ""),
      comoConheceu: String(d.get("comoConheceu") ?? "") as (typeof COMO_CONHECEU)[number] | "",
      jaMembro: d.get("jaMembro") === "sim",
      jaBatizado: d.get("jaBatizado") === "sim",
      ministeriosInteresse: d.getAll("ministeriosInteresse").map(String),
      consentimento: true,
    });
  }

  return (
    <Formulario erros={erros} aoEnviar={enviar}>
      <div className="mb-6 flex items-center gap-4">
        <h2 ref={tituloParte} tabIndex={-1} className="flex-1 text-cartao outline-none">
          {parte === 1 ? "Quem está chegando?" : "Um pouco da sua história"}
        </h2>
        <span className="text-[0.9375rem] text-suave">Parte {parte} de 2</span>
        <span aria-hidden className="flex gap-1.5 max-sm:hidden">
          {[1, 2].map((n) => (
            <span key={n} className={cx("h-5 w-4 rounded-t-full transition-colors duration-300", n <= parte ? "bg-marrom" : "bg-areia")} />
          ))}
        </span>
      </div>

      <div hidden={parte !== 1} className="space-y-5">
        <CampoTexto rotulo="Nome completo" nome="nome" autoComplete="name" required maxLength={120} erro={erros.nome} />
        <CampoTexto rotulo="E-mail" nome="email" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required erro={erros.email} />
        <CampoTexto
          rotulo="WhatsApp"
          nome="telefone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="(11) 91234-5678"
          required
          ajuda="Só a liderança vê o seu número."
          erro={erros.telefone}
          onChange={(e) => {
            const campo = e.currentTarget;
            // Só formata quando a pessoa digita no fim, para o cursor não pular.
            if (campo.selectionStart === campo.value.length) campo.value = formatarTelefone(campo.value);
          }}
        />
        <CampoSenha rotulo="Crie uma senha" nome="senha" autoComplete="new-password" required ajuda="Pelo menos 8 caracteres, com letras e números." erro={erros.senha} />
      </div>

      <div hidden={parte !== 2} className="space-y-7">
        <p className="-mt-3 text-suave">Tudo aqui é opcional. Responda o que quiser.</p>
        <GrupoRadio legenda="Você já é membro da Arca?" nome="jaMembro" opcoes={SIM_NAO} compacto />
        <GrupoRadio legenda="Você já foi batizado nas águas?" nome="jaBatizado" opcoes={SIM_NAO} compacto />
        <CampoSelecao rotulo="Como você conheceu a Arca?" nome="comoConheceu" opcoes={COMO_CONHECEU} vazio="Escolha uma opção" erro={erros.comoConheceu} />
        {ministerios.length > 0 && <GrupoMarcacao legenda="Algum ministério chama a sua atenção?" nome="ministeriosInteresse" opcoes={ministerios} />}
        <CampoTexto rotulo="Data de nascimento" nome="nascimento" type="date" min="1900-01-01" max={hoje} autoComplete="bday" ajuda="Para a família lembrar de você no seu dia." erro={erros.nascimento} />
        <div className="rounded-cartao bg-bege/60 p-5">
          <p className="font-bold">Seus dados, com cuidado</p>
          <p className="mt-1 text-[0.9375rem] leading-relaxed">
            Usamos essas informações só para te acolher e falar com você sobre a vida da igreja. Não vendemos nem passamos para ninguém. Você pode ver, corrigir ou apagar tudo na sua conta.{" "}
            <Link href="/privacidade" target="_blank" className="font-semibold text-marrom underline decoration-2 underline-offset-4">
              Ler a política de privacidade<span className="sr-only"> (abre em outra janela)</span>
            </Link>
          </p>
          <CampoMarcacao className="mt-3" nome="consentimento" required rotulo={<strong className="font-semibold">Autorizo a Igreja Arca a guardar e usar meus dados desse jeito.</strong>} erro={erros.consentimento} />
        </div>
      </div>

      <div role="alert">
        <MensagemErro>{erro && Object.keys(erros).length === 0 ? erro : null}</MensagemErro>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
        {parte === 2 && (
          <Botao variante="contorno" tamanho="grande" icone={ArrowLeft} onClick={() => irPara(1)} disabled={enviando}>
            Voltar
          </Botao>
        )}
        <Botao type="submit" tamanho="grande" carregando={enviando} iconeDepois={parte === 1 ? ArrowRight : undefined} className="flex-1">
          {parte === 1 ? "Continuar" : enviando ? "Criando a sua conta..." : "Criar minha conta"}
        </Botao>
      </div>
      <p className="mt-6 text-center">
        Já tem conta?{" "}
        <Link href={linkEntrar} className="inline-flex min-h-11 items-center font-semibold text-marrom underline decoration-dourado decoration-2 underline-offset-4">
          Entrar
        </Link>
      </p>
    </Formulario>
  );
}
