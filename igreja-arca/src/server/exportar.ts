import "server-only";
import { gerarCsv, type CelulaCsv } from "@/lib/csv";
import { ROTULO_PAPEL, ROTULO_STATUS_CANDIDATURA, ROTULO_STATUS_SOLICITACAO, ROTULO_TIPO_SOLICITACAO, TIPOS_SOLICITACAO, type TipoSolicitacao } from "@/lib/dominio";
import { dataSP, horaDoInstante } from "@/lib/tempo";
import { listarUsuarios } from "./admin";
import { exigirPapelDe, type Ator } from "./auth";
import { listarInteressados, obterAviso } from "./avisos";
import { listarPresencasDoCulto } from "./cultos";
import { erros } from "./erros";
import { listarSolicitacoes } from "./pastoral";
import { listarCandidaturas } from "./servir";

export interface ArquivoCsv {
  nomeArquivo: string;
  conteudo: string;
}
const dataBR = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? d.split("-").reverse().join("/") : "");
const quando = (d: Date) => `${dataBR(dataSP(d))} ${horaDoInstante(d)}`;

export async function csvPresencas(ator: Ator | null, cultoId: string, data: string): Promise<ArquivoCsv> {
  const l = await listarPresencasDoCulto(ator, cultoId, data);
  const linhas: CelulaCsv[][] = l.confirmados.map((c) => [c.nome, c.acompanhantes, c.criancas, 1 + c.acompanhantes, c.telefone, c.email, quando(c.confirmadoEm)]);
  linhas.push(["Total esperado", l.confirmados.reduce((s, c) => s + c.acompanhantes, 0), l.totalCriancas, l.totalEsperado, "", "", ""]);
  return {
    nomeArquivo: `arca-presenca-${l.culto.id}-${data}.csv`,
    conteudo: gerarCsv(["Nome", "Acompanhantes", "Crianças (entre os acompanhantes)", "Total de pessoas", "Telefone", "E-mail", "Confirmado em"], linhas),
  };
}

export async function csvMembros(ator: Ator | null): Promise<ArquivoCsv> {
  const { itens } = await listarUsuarios(ator, { todos: true });
  return {
    nomeArquivo: `arca-membros-${dataSP(new Date())}.csv`,
    conteudo: gerarCsv(
      ["Nome", "E-mail", "Telefone", "Papel", "Nascimento", "Disse que já é membro", "Já foi batizado", "Como conheceu a Arca", "Serve em", "Tem interesse em", "Conta ativa", "Cadastro em", "Exemplo"],
      itens.map((u) => [u.nome, u.email, u.telefone, ROTULO_PAPEL[u.papel], dataBR(u.nascimento), u.jaMembro, u.jaBatizado, u.comoConheceu, u.ministerios.join(", "), u.ministeriosInteresse.join(", "), u.ativo, quando(u.criadoEm), u.exemplo]),
    ),
  };
}

/** Inscrições de voluntários com o andamento de cada uma. */
export async function csvVoluntarios(ator: Ator | null): Promise<ArquivoCsv> {
  const lista = await listarCandidaturas(ator, { todas: true });
  return {
    nomeArquivo: `arca-voluntarios-${dataSP(new Date())}.csv`,
    conteudo: gerarCsv(
      ["Nome", "Telefone", "E-mail", "Ministério", "Situação", "Disponibilidade", "Experiência", "Por que quer servir", "Inscrição em"],
      lista.map((c) => [c.nome, c.telefone, c.email, c.ministerioNome, ROTULO_STATUS_CANDIDATURA[c.status], c.disponibilidadeTexto, c.experiencia, c.motivo, quando(c.criadoEm)]),
    ),
  };
}

export async function csvSolicitacoes(ator: Ator | null, tipo?: string | null): Promise<ArquivoCsv> {
  exigirPapelDe(ator, "admin");
  if (tipo && !TIPOS_SOLICITACAO.includes(tipo as TipoSolicitacao)) throw erros.invalido("Este tipo de solicitação não existe.");
  const lista = await listarSolicitacoes(ator, { tipo: (tipo as TipoSolicitacao) || null, todas: true });
  return {
    nomeArquivo: `arca-solicitacoes${tipo ? `-${tipo}` : ""}-${dataSP(new Date())}.csv`,
    conteudo: gerarCsv(
      ["Nome", "Telefone", "E-mail", "Pedido", "Situação", "Mensagem", "Melhor horário", "Respostas", "Anotação da liderança", "Enviado em"],
      lista.map((s) => [
        s.nome,
        s.telefone,
        s.email,
        ROTULO_TIPO_SOLICITACAO[s.tipo],
        ROTULO_STATUS_SOLICITACAO[s.status],
        s.mensagem,
        s.melhorHorario,
        Object.entries(s.dados)
          .map(([k, val]) => `${k}: ${typeof val === "boolean" ? (val ? "Sim" : "Não") : val}`)
          .join(" | "),
        s.anotacao,
        quando(s.criadoEm),
      ]),
    ),
  };
}

export async function csvEvento(ator: Ator | null, avisoId: string): Promise<ArquivoCsv> {
  exigirPapelDe(ator, "admin");
  const a = await obterAviso(ator, avisoId);
  if (!a) throw erros.naoEncontrado("Este evento não existe mais.");
  const lista = await listarInteressados(ator, avisoId);
  return {
    nomeArquivo: `arca-evento-${a.eventoEm ? dataSP(a.eventoEm) : dataSP(a.criadoEm)}.csv`,
    conteudo: gerarCsv(["Nome", "Acompanhantes", "Telefone", "Confirmado em"], lista.map((i) => [i.nome, i.acompanhantes, i.telefone, quando(i.confirmadoEm)])),
  };
}
