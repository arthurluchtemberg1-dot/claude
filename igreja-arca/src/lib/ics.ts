/** Arquivo de calendário (.ics) com um evento e lembrete de uma hora antes. */
export interface EventoIcs {
  uid: string;
  nomeArquivo: string;
  titulo: string;
  descricao: string;
  local?: string;
  inicio: Date;
  fim: Date;
}
export interface ArquivoIcs {
  nomeArquivo: string;
  conteudo: string;
}

function instante(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}
function texto(t: string): string {
  return t.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/([,;])/g, "\\$1");
}
/** RFC 5545: linhas de no máximo 75 bytes; as continuações começam com espaço. */
function dobrar(linha: string): string {
  const partes: string[] = [];
  let atual = "";
  let bytes = 0;
  for (const c of linha) {
    const n = new TextEncoder().encode(c).length;
    if (bytes + n > (partes.length ? 74 : 75)) {
      partes.push(atual);
      atual = "";
      bytes = 0;
    }
    atual += c;
    bytes += n;
  }
  partes.push(atual);
  return partes.join("\r\n ");
}

export function gerarIcs(e: EventoIcs, agora: Date = new Date()): ArquivoIcs {
  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Igreja Arca//App//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.uid}@igrejaarca`,
    `DTSTAMP:${instante(agora)}`,
    `DTSTART:${instante(e.inicio)}`,
    `DTEND:${instante(e.fim)}`,
    `SUMMARY:${texto(e.titulo)}`,
    `DESCRIPTION:${texto(e.descricao)}`,
    ...(e.local ? [`LOCATION:${texto(e.local)}`] : []),
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:${texto(`${e.titulo}: começa em 1 hora`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return { nomeArquivo: e.nomeArquivo, conteudo: linhas.map(dobrar).join("\r\n") + "\r\n" };
}
