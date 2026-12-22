/**
 * Tempo da Arca — funções puras, sempre no fuso America/Sao_Paulo,
 * independentes do fuso do servidor ou do navegador.
 */
export const FUSO = "America/Sao_Paulo";

export interface PartesSP {
  ano: number;
  mes: number; // 1-12
  dia: number;
  hora: number;
  minuto: number;
  segundo: number;
  diaSemana: number; // 0 = domingo
}

const fmtPartes = new Intl.DateTimeFormat("en-US", {
  timeZone: FUSO,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** Decompõe um instante no relógio de parede de São Paulo. */
export function partesSP(instante: Date): PartesSP {
  const p: Record<string, number> = {};
  for (const parte of fmtPartes.formatToParts(instante)) {
    if (parte.type !== "literal") p[parte.type] = Number(parte.value);
  }
  const ano = p.year ?? 1970;
  const mes = p.month ?? 1;
  const dia = p.day ?? 1;
  return {
    ano,
    mes,
    dia,
    hora: p.hour ?? 0,
    minuto: p.minute ?? 0,
    segundo: p.second ?? 0,
    diaSemana: new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay(),
  };
}

/** Converte um horário de parede de São Paulo no instante (UTC) correspondente. */
export function instanteSP(ano: number, mes: number, dia: number, hora = 0, minuto = 0): Date {
  const alvo = Date.UTC(ano, mes - 1, dia, hora, minuto);
  let palpite = alvo;
  for (let i = 0; i < 3; i++) {
    const p = partesSP(new Date(palpite));
    const visto = Date.UTC(p.ano, p.mes - 1, p.dia, p.hora, p.minuto);
    const erro = visto - alvo;
    if (erro === 0) break;
    palpite -= erro;
  }
  return new Date(palpite);
}

const dois = (n: number) => String(n).padStart(2, "0");

/** 'AAAA-MM-DD' do dia em São Paulo. */
export function dataSP(instante: Date): string {
  const p = partesSP(instante);
  return `${p.ano}-${dois(p.mes)}-${dois(p.dia)}`;
}

export function analisarData(data: string): { ano: number; mes: number; dia: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
  if (!m) return null;
  const ano = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  const conf = new Date(Date.UTC(ano, mes - 1, dia));
  if (conf.getUTCFullYear() !== ano || conf.getUTCMonth() !== mes - 1 || conf.getUTCDate() !== dia) return null;
  return { ano, mes, dia };
}

export function analisarHora(hora: string): { hora: number; minuto: number } {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hora);
  if (!m) return { hora: 0, minuto: 0 };
  return { hora: Number(m[1]), minuto: Number(m[2]) };
}

/** Soma dias a uma data de calendário 'AAAA-MM-DD'. */
export function somarDias(data: string, dias: number): string {
  const a = analisarData(data);
  if (!a) return data;
  const d = new Date(Date.UTC(a.ano, a.mes - 1, a.dia + dias));
  return `${d.getUTCFullYear()}-${dois(d.getUTCMonth() + 1)}-${dois(d.getUTCDate())}`;
}

export function diaSemanaDaData(data: string): number {
  const a = analisarData(data);
  if (!a) return 0;
  return new Date(Date.UTC(a.ano, a.mes - 1, a.dia)).getUTCDay();
}

/** Instante de um horário 'HH:MM' numa data 'AAAA-MM-DD', em São Paulo. */
export function instanteDe(data: string, hora: string): Date {
  const a = analisarData(data) ?? { ano: 1970, mes: 1, dia: 1 };
  const h = analisarHora(hora);
  return instanteSP(a.ano, a.mes, a.dia, h.hora, h.minuto);
}

export interface HorarioRecorrente {
  diaSemana: number; // 0 = domingo
  hora: string; // 'HH:MM'
  duracaoMin: number;
}

export interface Ocorrencia {
  /** Data do culto em São Paulo, 'AAAA-MM-DD'. */
  data: string;
  inicio: Date;
  fim: Date;
  /** Verdadeiro quando o culto já começou e ainda não terminou. */
  emAndamento: boolean;
}

/**
 * Próxima ocorrência de um culto semanal a partir de `agora`.
 * Um culto em andamento continua sendo "o próximo" até terminar; depois disso,
 * a função aponta para a semana seguinte. Nunca devolve data vencida.
 */
export function proximaOcorrencia(culto: HorarioRecorrente, agora: Date): Ocorrencia {
  const hoje = dataSP(agora);
  const duracao = Math.max(1, culto.duracaoMin) * 60_000;
  // Começa em ontem para cobrir cultos que atravessam a meia-noite.
  for (let delta = -1; delta <= 8; delta++) {
    const data = somarDias(hoje, delta);
    if (diaSemanaDaData(data) !== culto.diaSemana) continue;
    const inicio = instanteDe(data, culto.hora);
    const fim = new Date(inicio.getTime() + duracao);
    if (fim.getTime() > agora.getTime()) {
      return { data, inicio, fim, emAndamento: inicio.getTime() <= agora.getTime() };
    }
  }
  // Inalcançável: em 10 dias sempre existe uma ocorrência futura.
  const data = somarDias(hoje, 7);
  const inicio = instanteDe(data, culto.hora);
  return { data, inicio, fim: new Date(inicio.getTime() + duracao), emAndamento: false };
}

/** As próximas `quantas` ocorrências (a primeira pode estar em andamento). */
export function proximasOcorrencias(culto: HorarioRecorrente, agora: Date, quantas: number): Ocorrencia[] {
  const primeira = proximaOcorrencia(culto, agora);
  const duracao = Math.max(1, culto.duracaoMin) * 60_000;
  const lista: Ocorrencia[] = [primeira];
  for (let i = 1; i < quantas; i++) {
    const data = somarDias(primeira.data, 7 * i);
    const inicio = instanteDe(data, culto.hora);
    lista.push({ data, inicio, fim: new Date(inicio.getTime() + duracao), emAndamento: false });
  }
  return lista;
}

/** Devolve o início se `data` for mesmo um dia deste culto; senão, null. */
export function ocorrenciaNaData(culto: HorarioRecorrente, data: string): Ocorrencia | null {
  if (!analisarData(data) || diaSemanaDaData(data) !== culto.diaSemana) return null;
  const inicio = instanteDe(data, culto.hora);
  return { data, inicio, fim: new Date(inicio.getTime() + Math.max(1, culto.duracaoMin) * 60_000), emAndamento: false };
}

/** Entre vários cultos, qual vem primeiro (em andamento conta como o primeiro). */
export function proximoEntre<T extends HorarioRecorrente>(
  cultos: T[],
  agora: Date,
): { culto: T; ocorrencia: Ocorrencia } | null {
  let melhor: { culto: T; ocorrencia: Ocorrencia } | null = null;
  for (const culto of cultos) {
    const ocorrencia = proximaOcorrencia(culto, agora);
    if (!melhor || ocorrencia.inicio.getTime() < melhor.ocorrencia.inicio.getTime()) melhor = { culto, ocorrencia };
  }
  return melhor;
}

export interface Restante {
  total: number; // ms, nunca negativo
  dias: number;
  horas: number;
  minutos: number;
  segundos: number;
}

export function tempoRestante(ate: Date, agora: Date): Restante {
  const total = Math.max(0, ate.getTime() - agora.getTime());
  const s = Math.floor(total / 1000);
  return {
    total,
    dias: Math.floor(s / 86400),
    horas: Math.floor((s % 86400) / 3600),
    minutos: Math.floor((s % 3600) / 60),
    segundos: s % 60,
  };
}

// ---------- Formatação em português ----------

export const DIAS_SEMANA = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"] as const;
export const DIAS_SEMANA_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;
export const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"] as const;
export const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"] as const;

export function nomeDiaSemana(dia: number): string {
  return DIAS_SEMANA[((dia % 7) + 7) % 7] ?? "";
}

/** '20:00' → '20h' · '05:30' → '05h30' */
export function formatarHora(hora: string): string {
  const h = analisarHora(hora);
  return h.minuto === 0 ? `${dois(h.hora)}h` : `${dois(h.hora)}h${dois(h.minuto)}`;
}

export function horaDoInstante(instante: Date): string {
  const p = partesSP(instante);
  return formatarHora(`${p.hora}:${dois(p.minuto)}`);
}

/** '2026-12-27' → 'domingo, 27 de dezembro' */
export function formatarDataLonga(data: string, comAno = false): string {
  const a = analisarData(data);
  if (!a) return data;
  const base = `${nomeDiaSemana(diaSemanaDaData(data)).toLowerCase()}, ${a.dia} de ${MESES[a.mes - 1]}`;
  return comAno ? `${base} de ${a.ano}` : base;
}

/** '2026-12-27' → '27 dez' */
export function formatarDataCurta(data: string): string {
  const a = analisarData(data);
  if (!a) return data;
  return `${a.dia} ${MESES_CURTOS[a.mes - 1]}`;
}

/** Instante → '27 de dezembro de 2026' */
export function formatarDia(instante: Date | string): string {
  const p = partesSP(new Date(instante));
  return `${p.dia} de ${MESES[p.mes - 1]} de ${p.ano}`;
}

/** Instante → 'domingo, 27 de dezembro, às 20h' */
export function formatarDataHora(instante: Date | string): string {
  const d = new Date(instante);
  return `${formatarDataLonga(dataSP(d))}, às ${horaDoInstante(d)}`;
}

/** Data relativa ao dia de hoje: 'hoje', 'amanhã', 'domingo', '27 de dezembro'. */
export function quandoRelativo(data: string, agora: Date): string {
  const hoje = dataSP(agora);
  if (data === hoje) return "hoje";
  if (data === somarDias(hoje, 1)) return "amanhã";
  for (let i = 2; i <= 6; i++) {
    if (data === somarDias(hoje, i)) return nomeDiaSemana(diaSemanaDaData(data)).toLowerCase();
  }
  const a = analisarData(data);
  return a ? `${a.dia} de ${MESES[a.mes - 1]}` : data;
}

/** 'agora há pouco', 'há 3 horas', 'ontem', 'há 5 dias', '12 de março'. */
export function haQuantoTempo(instante: Date | string, agora: Date = new Date()): string {
  const d = new Date(instante);
  const seg = Math.floor((agora.getTime() - d.getTime()) / 1000);
  if (seg < 90) return "agora há pouco";
  const min = Math.floor(seg / 60);
  if (min < 60) return min === 1 ? "há 1 minuto" : `há ${min} minutos`;
  const h = Math.floor(min / 60);
  if (h < 24) return h === 1 ? "há 1 hora" : `há ${h} horas`;
  const dias = Math.floor(h / 24);
  if (dias === 1) return "ontem";
  if (dias < 30) return `há ${dias} dias`;
  return formatarDia(d);
}

export function saudacaoPorHorario(agora: Date): "Bom dia" | "Boa tarde" | "Boa noite" {
  const { hora } = partesSP(agora);
  if (hora >= 5 && hora < 12) return "Bom dia";
  if (hora >= 12 && hora < 18) return "Boa tarde";
  return "Boa noite";
}

/** Matriz de semanas (domingo a sábado) de um mês, para o calendário. */
export function semanasDoMes(ano: number, mes: number): (string | null)[][] {
  const primeiro = new Date(Date.UTC(ano, mes - 1, 1));
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const semanas: (string | null)[][] = [];
  let semana: (string | null)[] = Array.from({ length: primeiro.getUTCDay() }, () => null);
  for (let dia = 1; dia <= diasNoMes; dia++) {
    semana.push(`${ano}-${dois(mes)}-${dois(dia)}`);
    if (semana.length === 7) {
      semanas.push(semana);
      semana = [];
    }
  }
  if (semana.length) {
    while (semana.length < 7) semana.push(null);
    semanas.push(semana);
  }
  return semanas;
}
