import "server-only";
import { BookHeart, CalendarX, Droplets, HandHeart, HeartHandshake, KeyRound, ListChecks, MessageCircleHeart, type LucideIcon } from "lucide-react";
import { primeiroNome, ROTULO_TIPO_SOLICITACAO } from "@/lib/dominio";
import { formatarDataLonga } from "@/lib/tempo";
import type { Pendencias } from "./secoes";
import { desde, plural } from "./whatsapp";
import { listarPedidosRedefinicao, type Ator } from "@/server/auth";
import { listarComentariosAdmin, listarPedidosAdmin } from "@/server/oracao";
import { listarTarefas } from "@/server/organizacao";
import { listarSolicitacoes } from "@/server/pastoral";
import { listarCandidaturas, listarEscalas } from "@/server/servir";
import { listarTestemunhosAdmin } from "@/server/testemunhos";

export interface ItemFila {
  chave: string;
  /** Quantas pessoas ou coisas esperam nesta linha. A soma é o número do título e dos selos do menu. */
  n: number;
  icone: LucideIcon;
  titulo: string;
  detalhe: string;
  href: string;
  acao: string;
}

const DIA = 86_400_000;

/** O que espera por alguém da liderança, do mais delicado ao que pode aguardar. Só dado real. */
export async function filaDeHoje(eu: Ator, agora: Date): Promise<ItemFila[]> {
  const [pedidos, senhas, solicitacoes, testemunhos, comentarios, candidaturas, tarefas, escalas] = await Promise.all([
    listarPedidosAdmin(eu, "ativo"),
    listarPedidosRedefinicao(eu),
    listarSolicitacoes(eu, { status: "novo" }),
    listarTestemunhosAdmin(eu, "pendente"),
    listarComentariosAdmin(eu, "pendente"),
    listarCandidaturas(eu, { status: "recebida" }),
    listarTarefas(eu, agora),
    listarEscalas(eu, 1, agora),
  ]);
  const fila: ItemFila[] = [];
  const por = (i: ItemFila | false) => i && fila.push(i);
  const ha = (d: Date) => desde(d, agora);

  const urgentes = pedidos.filter((p) => p.urgente && agora.getTime() - p.criadoEm.getTime() < 7 * DIA);
  por(
    urgentes.length > 0 && {
      chave: "urgentes",
      n: urgentes.length,
      icone: HandHeart,
      titulo: urgentes.length === 1 ? "Um pedido de oração urgente" : `${urgentes.length} pedidos de oração urgentes`,
      detalhe: urgentes.some((p) => p.privado) ? "Tem pedido reservado. Ore e, se puder, ligue para a pessoa." : "Ore e, se puder, ligue para a pessoa.",
      href: "/admin/oracao?ver=urgentes",
      acao: "Ler e orar",
    },
  );
  const semLink = senhas.filter((s) => s.status === "pendente");
  por(
    semLink.length > 0 && {
      chave: "senhas",
      n: semLink.length,
      icone: KeyRound,
      titulo: semLink.length === 1 ? `${primeiroNome(semLink[0]!.nome)} não consegue entrar no app` : `${semLink.length} pessoas não conseguem entrar no app`,
      detalhe: `Falta enviar o link da senha nova. Pediu ${ha(semLink[semLink.length - 1]!.criadoEm)}.`,
      href: "/admin/usuarios?aba=senhas",
      acao: "Enviar o link",
    },
  );
  for (const s of solicitacoes.slice(0, 4)) {
    por({ chave: s.id, n: 1, icone: Droplets, titulo: `${primeiroNome(s.nome)}: “${ROTULO_TIPO_SOLICITACAO[s.tipo]}”`, detalhe: `Escreveu ${ha(s.criadoEm)} e ainda não teve resposta.`, href: `/admin/solicitacoes?tipo=${s.tipo}`, acao: "Responder" });
  }
  por(
    solicitacoes.length > 4 && { chave: "mais-solicitacoes", n: solicitacoes.length - 4, icone: Droplets, titulo: `Mais ${plural(solicitacoes.length - 4, "pessoa", "pessoas")} esperando uma conversa`, detalhe: "Batismo, membresia ou uma palavra com o pastor.", href: "/admin/solicitacoes?status=novo", acao: "Ver todas" },
  );
  const faltas = escalas.flatMap((e) => e.equipes.flatMap((q) => q.pessoas.filter((p) => p.status === "recusada").map((p) => ({ p, e, q }))));
  for (const f of faltas.slice(0, 3)) {
    por({
      chave: f.p.escalaId,
      n: 1,
      icone: CalendarX,
      titulo: `${primeiroNome(f.p.nome)} não vai poder servir`,
      detalhe: `${f.q.ministerio.nome}, ${formatarDataLonga(f.e.ocorrencia.data)}. Dá tempo de chamar outra pessoa.`,
      href: `/admin/escalas?culto=${f.e.culto.id}&data=${f.e.ocorrencia.data}`,
      acao: "Ajustar a escala",
    });
  }
  por(
    faltas.length > 3 && { chave: "mais-faltas", n: faltas.length - 3, icone: CalendarX, titulo: `Mais ${plural(faltas.length - 3, "pessoa não vai", "pessoas não vão")} poder servir`, detalhe: "Confira as escalas dos próximos cultos.", href: "/admin/escalas", acao: "Ver as escalas" },
  );
  por(
    testemunhos.length > 0 && {
      chave: "testemunhos",
      n: testemunhos.length,
      icone: BookHeart,
      titulo: testemunhos.length === 1 ? "Um testemunho para ler" : `${testemunhos.length} testemunhos para ler`,
      detalhe: `“${testemunhos[testemunhos.length - 1]!.titulo}” chegou ${ha(testemunhos[testemunhos.length - 1]!.enviadoEm)}.`,
      href: "/admin/testemunhos",
      acao: "Ler agora",
    },
  );
  por(
    comentarios.length > 0 && {
      chave: "comentarios",
      n: comentarios.length,
      icone: MessageCircleHeart,
      titulo: comentarios.length === 1 ? "Uma palavra de apoio para aprovar" : `${comentarios.length} palavras de apoio para aprovar`,
      detalhe: "Só aparecem no pedido de oração depois do seu sim.",
      href: "/admin/oracao?aba=comentarios",
      acao: "Conferir",
    },
  );
  por(
    candidaturas.length > 0 && {
      chave: "candidaturas",
      n: candidaturas.length,
      icone: HeartHandshake,
      titulo: candidaturas.length === 1 ? `${primeiroNome(candidaturas[0]!.nome)} quer servir em ${candidaturas[0]!.ministerioNome}` : `${candidaturas.length} pessoas querem servir`,
      detalhe: candidaturas.length === 1 ? `Se inscreveu ${ha(candidaturas[0]!.criadoEm)}.` : `Em ${[...new Set(candidaturas.map((c) => c.ministerioNome))].slice(0, 3).join(", ")}.`,
      href: "/admin/voluntarios?status=recebida",
      acao: "Conhecer",
    },
  );
  const atrasadas = tarefas.abertas.filter((t) => t.atrasada);
  por(
    atrasadas.length > 0 && {
      chave: "tarefas",
      n: atrasadas.length,
      icone: ListChecks,
      titulo: atrasadas.length === 1 ? "Uma tarefa passou do prazo" : `${atrasadas.length} tarefas passaram do prazo`,
      detalhe: atrasadas
        .slice(0, 2)
        .map((t) => t.titulo)
        .join("; "),
      href: "/admin/tarefas",
      acao: "Ver tarefas",
    },
  );
  return fila;
}

/** Selos do menu: a mesma fila da tela "Hoje", somada por seção do painel. */
export function pendenciasDaFila(fila: ItemFila[]): Pendencias {
  const p: Pendencias = {};
  for (const i of fila) {
    const secao = i.href.split("?")[0]!;
    p[secao] = (p[secao] ?? 0) + i.n;
  }
  return p;
}
