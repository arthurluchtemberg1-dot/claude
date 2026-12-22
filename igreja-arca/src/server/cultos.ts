import "server-only";
import { z } from "zod";
import { novoId, q, tx, um } from "@/lib/db";
import { dataSP, formatarDataLonga, formatarHora, instanteDe, ocorrenciaNaData, proximaOcorrencia, proximasOcorrencias, type Ocorrencia } from "@/lib/tempo";
import { gerarIcs, type ArquivoIcs } from "@/lib/ics";
import { exigirAtor, exigirPapelDe, type Ator } from "./auth";
import { erros, validar, v } from "./erros";
import { notificar } from "./notificacoes";

export interface Culto {
  id: string;
  nome: string;
  diaSemana: number;
  hora: string;
  duracaoMin: number;
  resumo: string;
  descricao: string;
  paraQuem: string;
  fotoChave: string;
  ordem: number;
  ativo: boolean;
}

export interface Presenca {
  id: string;
  cultoId: string;
  cultoNome: string;
  data: string;
  inicio: Date;
  acompanhantes: number;
  criancas: number;
  status: "confirmada" | "cancelada";
  criadoEm: Date;
}

export interface CultoComProxima extends Culto {
  proxima: Ocorrencia;
  /** Minha presença na próxima ocorrência (null para visitante ou quem não confirmou). */
  minhaPresenca: Presenca | null;
}

interface LinhaCulto {
  id: string;
  nome: string;
  dia_semana: number;
  hora: string;
  duracao_min: number;
  resumo: string;
  descricao: string;
  para_quem: string;
  foto_chave: string;
  ordem: number;
  ativo: boolean;
}
function paraCulto(l: LinhaCulto): Culto {
  return {
    id: l.id,
    nome: l.nome,
    diaSemana: l.dia_semana,
    hora: l.hora,
    duracaoMin: l.duracao_min,
    resumo: l.resumo,
    descricao: l.descricao,
    paraQuem: l.para_quem,
    fotoChave: l.foto_chave,
    ordem: l.ordem,
    ativo: l.ativo,
  };
}

interface LinhaPresenca {
  id: string;
  culto_id: string;
  culto_nome: string;
  data: string;
  inicio_em: Date;
  acompanhantes: number;
  criancas: number;
  status: "confirmada" | "cancelada";
  criado_em: Date;
}
function paraPresenca(l: LinhaPresenca): Presenca {
  return {
    id: l.id,
    cultoId: l.culto_id,
    cultoNome: l.culto_nome,
    data: l.data,
    inicio: new Date(l.inicio_em),
    acompanhantes: l.acompanhantes,
    criancas: l.criancas,
    status: l.status,
    criadoEm: new Date(l.criado_em),
  };
}
const SQL_PRESENCA = `select p.id, p.culto_id, c.nome as culto_nome, p.data, p.inicio_em, p.acompanhantes, p.criancas, p.status, p.criado_em
  from presencas p join cultos c on c.id = p.culto_id`;

export async function listarCultos(opcoes: { incluirInativos?: boolean } = {}): Promise<Culto[]> {
  const linhas = await q<LinhaCulto>(`select * from cultos ${opcoes.incluirInativos ? "" : "where ativo"} order by ordem, dia_semana, hora`);
  return linhas.map(paraCulto);
}

export async function obterCulto(id: string): Promise<Culto | null> {
  const l = await um<LinhaCulto>("select * from cultos where id = $1", [id]);
  return l ? paraCulto(l) : null;
}

/** Os cultos ativos com a próxima data calculada, do mais próximo para o mais distante. */
export async function listarCultosComProxima(ator: Ator | null, agora: Date = new Date()): Promise<CultoComProxima[]> {
  const cultos = await listarCultos();
  const minhas = ator
    ? await q<LinhaPresenca>(`${SQL_PRESENCA} where p.usuario_id = $1 and p.status = 'confirmada' and p.data >= $2`, [ator.id, dataSP(new Date(agora.getTime() - 86_400_000))])
    : [];
  return cultos
    .map((c) => {
      const proxima = proximaOcorrencia(c, agora);
      const minha = minhas.find((p) => p.culto_id === c.id && p.data === proxima.data);
      return { ...c, proxima, minhaPresenca: minha ? paraPresenca(minha) : null };
    })
    .sort((a, b) => a.proxima.inicio.getTime() - b.proxima.inicio.getTime());
}

/** O próximo culto da casa (pode estar em andamento). */
export async function proximoCulto(ator: Ator | null, agora: Date = new Date()): Promise<CultoComProxima | null> {
  return (await listarCultosComProxima(ator, agora))[0] ?? null;
}

/** Próximas datas de um culto, para a pessoa escolher em qual confirmar. */
export async function proximasDatasDoCulto(cultoId: string, quantas = 4, agora: Date = new Date()): Promise<Ocorrencia[]> {
  const c = await obterCulto(cultoId);
  if (!c || !c.ativo) throw erros.naoEncontrado("Este culto não está mais na agenda.");
  return proximasOcorrencias(c, agora, Math.min(Math.max(quantas, 1), 8));
}

const esquemaPresenca = z
  .object({
    cultoId: v.id,
    data: v.data,
    acompanhantes: v.inteiro(0, 20, "Informe quantas pessoas vão com você (de 0 a 20).").optional().default(0),
    criancas: v.inteiro(0, 20, "Informe quantas crianças vão (de 0 a 20).").optional().default(0),
  })
  .refine((d) => d.criancas <= d.acompanhantes, {
    path: ["criancas"],
    message: "As crianças contam entre os acompanhantes. Confira os números pra gente.",
  });

/** Confirma (ou atualiza) a presença em uma ocorrência: culto + data. */
export async function confirmarPresenca(ator: Ator | null, entrada: unknown, agora: Date = new Date()): Promise<Presenca> {
  const eu = exigirAtor(ator);
  const d = validar(esquemaPresenca, entrada);
  const culto = await obterCulto(d.cultoId);
  if (!culto || !culto.ativo) throw erros.naoEncontrado("Este culto não está mais na agenda.");
  const oc = ocorrenciaNaData(culto, d.data);
  if (!oc) throw erros.invalido(`O ${culto.nome} não acontece nesse dia. Escolha uma das próximas datas.`);
  if (oc.fim.getTime() <= agora.getTime()) throw erros.invalido("Este culto já aconteceu. Que tal confirmar o próximo?");
  if (oc.inicio.getTime() - agora.getTime() > 60 * 86_400_000) throw erros.invalido("Ainda está cedo para confirmar esta data. Escolha um culto mais próximo.");
  await q(
    `insert into presencas (id, usuario_id, culto_id, data, inicio_em, acompanhantes, criancas, status)
     values ($1,$2,$3,$4,$5,$6,$7,'confirmada')
     on conflict (usuario_id, culto_id, data) do update
       set acompanhantes = excluded.acompanhantes, criancas = excluded.criancas, status = 'confirmada',
           inicio_em = excluded.inicio_em, atualizado_em = $8`,
    [novoId(), eu.id, culto.id, d.data, oc.inicio, d.acompanhantes, d.criancas, agora],
  );
  await notificar({
    usuarioId: eu.id,
    tipo: "culto",
    titulo: `Presença confirmada: ${culto.nome}`,
    texto: `Te esperamos ${formatarDataLonga(d.data)}, às ${formatarHora(culto.hora)}. Vai ser bom demais ter você em casa.`,
    link: "/cultos",
    chave: `presenca:${culto.id}:${d.data}`,
  });
  const l = await um<LinhaPresenca>(`${SQL_PRESENCA} where p.usuario_id = $1 and p.culto_id = $2 and p.data = $3`, [eu.id, culto.id, d.data]);
  if (!l) throw new Error("presença não gravada");
  return paraPresenca(l);
}

export async function cancelarPresenca(ator: Ator | null, entrada: unknown): Promise<void> {
  const eu = exigirAtor(ator);
  const d = validar(z.object({ cultoId: v.id, data: v.data }), entrada);
  const r = await q(
    "update presencas set status = 'cancelada', atualizado_em = $4 where usuario_id = $1 and culto_id = $2 and data = $3 and status = 'confirmada' returning id",
    [eu.id, d.cultoId, d.data, new Date()],
  );
  if (!r.length) throw erros.naoEncontrado("Não encontramos uma presença confirmada sua neste culto.");
  await q("delete from notificacoes where usuario_id = $1 and chave in ($2, $3)", [eu.id, `presenca:${d.cultoId}:${d.data}`, `lembrete:${d.cultoId}:${d.data}`]);
}

/** Minhas presenças: as que vêm aí e o histórico. */
export async function minhasPresencas(ator: Ator | null, agora: Date = new Date()): Promise<{ proximas: Presenca[]; anteriores: Presenca[] }> {
  const eu = exigirAtor(ator);
  const linhas = await q<LinhaPresenca & { duracao_min: number }>(
    `select p.id, p.culto_id, c.nome as culto_nome, p.data, p.inicio_em, p.acompanhantes, p.criancas, p.status, p.criado_em, c.duracao_min
     from presencas p join cultos c on c.id = p.culto_id
     where p.usuario_id = $1 and p.status = 'confirmada' order by p.inicio_em desc limit 120`,
    [eu.id],
  );
  const proximas: Presenca[] = [];
  const anteriores: Presenca[] = [];
  for (const l of linhas) {
    const fim = new Date(l.inicio_em).getTime() + l.duracao_min * 60_000;
    (fim > agora.getTime() ? proximas : anteriores).push(paraPresenca(l));
  }
  proximas.reverse();
  return { proximas, anteriores };
}

// ---------- Admin ----------

export interface PresencaAdmin {
  id: string;
  usuarioId: string;
  nome: string;
  telefone: string;
  email: string;
  acompanhantes: number;
  criancas: number;
  confirmadoEm: Date;
}
export interface ListaPresenca {
  culto: Culto;
  data: string;
  inicio: Date;
  confirmados: PresencaAdmin[];
  /** Pessoas que confirmaram + acompanhantes. */
  totalEsperado: number;
  totalCriancas: number;
}

/** Lista completa de confirmados em uma ocorrência. Só administradores (contém telefone). */
export async function listarPresencasDoCulto(ator: Ator | null, cultoId: string, data: string): Promise<ListaPresenca> {
  exigirPapelDe(ator, "admin");
  const culto = await obterCulto(cultoId);
  if (!culto) throw erros.naoEncontrado("Culto não encontrado.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) throw erros.invalido("Data inválida.");
  const linhas = await q<{ id: string; usuario_id: string; nome: string; telefone: string; email: string; acompanhantes: number; criancas: number; atualizado_em: Date }>(
    `select p.id, p.usuario_id, u.nome, u.telefone, u.email, p.acompanhantes, p.criancas, p.atualizado_em
     from presencas p join usuarios u on u.id = p.usuario_id
     where p.culto_id = $1 and p.data = $2 and p.status = 'confirmada' order by u.nome`,
    [cultoId, data],
  );
  const confirmados = linhas.map((l) => ({
    id: l.id,
    usuarioId: l.usuario_id,
    nome: l.nome,
    telefone: l.telefone,
    email: l.email,
    acompanhantes: l.acompanhantes,
    criancas: l.criancas,
    confirmadoEm: new Date(l.atualizado_em),
  }));
  return {
    culto,
    data,
    inicio: instanteDe(data, culto.hora),
    confirmados,
    totalEsperado: confirmados.reduce((s, c) => s + 1 + c.acompanhantes, 0),
    totalCriancas: confirmados.reduce((s, c) => s + c.criancas, 0),
  };
}

export interface ResumoOcorrencia {
  culto: Culto;
  ocorrencia: Ocorrencia;
  confirmacoes: number;
  totalEsperado: number;
  totalCriancas: number;
}

/** Para o painel: próximas ocorrências de cada culto com os totais esperados. */
export async function resumoProximasPresencas(ator: Ator | null, porCulto = 2, agora: Date = new Date()): Promise<ResumoOcorrencia[]> {
  exigirPapelDe(ator, "admin");
  const cultos = await listarCultos();
  const totais = await q<{ culto_id: string; data: string; n: number; pessoas: number; criancas: number }>(
    `select culto_id, data, count(*)::int as n, (count(*) + coalesce(sum(acompanhantes),0))::int as pessoas, coalesce(sum(criancas),0)::int as criancas
     from presencas where status = 'confirmada' and data >= $1 group by culto_id, data`,
    [dataSP(new Date(agora.getTime() - 86_400_000))],
  );
  const lista: ResumoOcorrencia[] = [];
  for (const culto of cultos) {
    for (const ocorrencia of proximasOcorrencias(culto, agora, porCulto)) {
      const t = totais.find((x) => x.culto_id === culto.id && x.data === ocorrencia.data);
      lista.push({ culto, ocorrencia, confirmacoes: t?.n ?? 0, totalEsperado: t?.pessoas ?? 0, totalCriancas: t?.criancas ?? 0 });
    }
  }
  return lista.sort((a, b) => a.ocorrencia.inicio.getTime() - b.ocorrencia.inicio.getTime());
}

const esquemaCulto = z.object({
  id: v.id,
  nome: v.texto("o nome do culto", 3, 80),
  diaSemana: v.inteiro(0, 6, "Escolha o dia da semana."),
  hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe o horário no formato 20:00."),
  duracaoMin: v.inteiro(20, 360, "A duração fica entre 20 minutos e 6 horas."),
  resumo: v.opcional(200),
  descricao: v.opcional(1200),
  paraQuem: v.opcional(300),
  ativo: z.coerce.boolean().optional().default(true),
});

/**
 * Admin edita dia/horário/textos de um culto. Presenças e escalas futuras acompanham a
 * mudança de horário; se o dia da semana mudar ou o culto sair da agenda, são canceladas e as pessoas avisadas.
 */
export async function atualizarCulto(ator: Ator | null, entrada: unknown): Promise<Culto> {
  exigirPapelDe(ator, "admin");
  const d = validar(esquemaCulto, entrada);
  const antes = await obterCulto(d.id);
  if (!antes) throw erros.naoEncontrado("Culto não encontrado.");
  const agora = new Date();
  await tx(async (e) => {
    await e.q(
      "update cultos set nome=$2, dia_semana=$3, hora=$4, duracao_min=$5, resumo=$6, descricao=$7, para_quem=$8, ativo=$9, atualizado_em=$10 where id=$1",
      [d.id, d.nome, d.diaSemana, d.hora, d.duracaoMin, d.resumo, d.descricao, d.paraQuem, d.ativo, agora],
    );
    const saiu = !d.ativo;
    const mudouDia = antes.diaSemana !== d.diaSemana || saiu;
    const mudouHora = antes.hora !== d.hora;
    if (!mudouDia && !mudouHora) return;
    const futuras = await e.q<{ id: string; usuario_id: string; data: string }>(
      "select id, usuario_id, data from presencas where culto_id = $1 and status = 'confirmada' and inicio_em > $2",
      [d.id, agora],
    );
    for (const p of futuras) {
      if (mudouDia) {
        await e.q("update presencas set status = 'cancelada', atualizado_em = $2 where id = $1", [p.id, agora]);
        await notificar(
          {
            usuarioId: p.usuario_id,
            tipo: "culto",
            titulo: saiu ? `${d.nome}: não teremos o encontro de ${formatarDataLonga(p.data)}` : `O ${d.nome} mudou de dia`,
            texto: saiu
              ? "Este culto saiu da agenda por enquanto, e a sua presença foi desmarcada. Veja os outros cultos da semana: tem lugar pra você."
              : "Sua presença foi desmarcada por causa da mudança. Confira a nova data e confirme de novo, por favor.",
            link: "/cultos",
            chave: `mudanca:${d.id}:${p.data}:${agora.getTime()}`,
          },
          e,
        );
      } else {
        await e.q("update presencas set inicio_em = $2 where id = $1", [p.id, instanteDe(p.data, d.hora)]);
        await notificar(
          {
            usuarioId: p.usuario_id,
            tipo: "culto",
            titulo: `Novo horário: ${d.nome} às ${formatarHora(d.hora)}`,
            texto: `O culto de ${formatarDataLonga(p.data)} agora começa às ${formatarHora(d.hora)}. Sua presença continua confirmada.`,
            link: "/cultos",
            chave: `mudanca:${d.id}:${p.data}:${agora.getTime()}`,
          },
          e,
        );
      }
    }
    const escalas = await e.q<{ id: string; data: string; usuario_id: string; ministerio_id: string }>("select id, data, usuario_id, ministerio_id from escalas where culto_id = $1 and inicio_em > $2", [d.id, agora]);
    for (const s of escalas) {
      if (mudouDia) await e.q("delete from escalas where id = $1", [s.id]);
      else await e.q("update escalas set inicio_em = $2 where id = $1", [s.id, instanteDe(s.data, d.hora)]);
      await notificar(
        {
          usuarioId: s.usuario_id,
          tipo: "escala",
          titulo: mudouDia ? `A escala do ${d.nome} foi desmarcada` : `Sua escala agora é às ${formatarHora(d.hora)}`,
          texto: saiu
            ? `O culto de ${formatarDataLonga(s.data)} saiu da agenda por enquanto. Obrigado pela disposição de servir.`
            : mudouDia
              ? `O culto de ${formatarDataLonga(s.data)} mudou, e a liderança vai montar uma nova escala.`
              : `O ${d.nome} de ${formatarDataLonga(s.data)} mudou de horário. Confira se você ainda consegue servir.`,
          link: "/servir#escala",
          chave: `mudanca-escala:${s.id}:${agora.getTime()}`,
        },
        e,
      );
    }
  });
  const depois = await obterCulto(d.id);
  if (!depois) throw new Error("culto sumiu");
  return depois;
}

// ---------- Calendário (.ics) ----------

/** Arquivo .ics de uma ocorrência, para "adicionar ao calendário do celular". */
export async function icsDoCulto(cultoId: string, data: string, opcoes: { endereco?: string; url?: string } = {}): Promise<ArquivoIcs> {
  const culto = await obterCulto(cultoId);
  if (!culto || !culto.ativo) throw erros.naoEncontrado("Este culto não está mais na agenda.");
  const oc = ocorrenciaNaData(culto, data);
  if (!oc) throw erros.invalido("Este culto não acontece nessa data.");
  return gerarIcs({
    uid: `${culto.id}-${data}`,
    nomeArquivo: `arca-${culto.id}-${data}.ics`,
    titulo: `${culto.nome} | Igreja Arca`,
    descricao: `${culto.resumo || "Culto na Igreja Arca."} Arca é casa, Arca é família.${opcoes.url ? ` ${opcoes.url}` : ""}`,
    local: opcoes.endereco ? `Igreja Arca, ${opcoes.endereco}` : "",
    inicio: oc.inicio,
    fim: oc.fim,
  });
}
