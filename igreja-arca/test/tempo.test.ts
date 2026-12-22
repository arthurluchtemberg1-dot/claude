import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { dataSP, formatarHora, instanteDe, ocorrenciaNaData, proximaOcorrencia, proximasOcorrencias, proximoEntre, quandoRelativo, saudacaoPorHorario, semanasDoMes, tempoRestante } from "@/lib/tempo";

const homens = { id: "homens", diaSemana: 2, hora: "05:30", duracaoMin: 60 };
const quinta = { id: "quinta", diaSemana: 4, hora: "20:00", duracaoMin: 105 };
const manha = { id: "manha", diaSemana: 0, hora: "10:00", duracaoMin: 105 };
const noite = { id: "noite", diaSemana: 0, hora: "20:00", duracaoMin: 105 };
const todos = [homens, quinta, manha, noite];
/** Instante a partir do relógio de São Paulo (UTC-3). */
const sp = (s: string) => new Date(`${s}-03:00`);

describe("próxima ocorrência", () => {
  it("encontra a próxima terça às 05h30", () => {
    const o = proximaOcorrencia(homens, sp("2026-12-21T12:00:00"));
    expect(o.data).toBe("2026-12-22");
    expect(o.inicio.toISOString()).toBe("2026-12-22T08:30:00.000Z");
    expect(o.emAndamento).toBe(false);
  });
  it("um segundo antes de começar ainda não está em andamento; no início, está", () => {
    expect(proximaOcorrencia(homens, sp("2026-12-22T05:29:59")).emAndamento).toBe(false);
    expect(proximaOcorrencia(homens, sp("2026-12-22T05:30:00"))).toMatchObject({ data: "2026-12-22", emAndamento: true });
  });
  it("em andamento até o fim exato; depois pula para a semana seguinte", () => {
    expect(proximaOcorrencia(homens, sp("2026-12-22T06:29:59"))).toMatchObject({ data: "2026-12-22", emAndamento: true });
    expect(proximaOcorrencia(homens, sp("2026-12-22T06:30:00"))).toMatchObject({ data: "2026-12-29", emAndamento: false });
  });
  it("vira o mês e o ano", () => {
    expect(proximaOcorrencia(homens, sp("2026-12-30T08:00:00")).data).toBe("2027-01-05");
    expect(proximaOcorrencia(manha, sp("2027-02-28T13:00:00")).data).toBe("2027-03-07");
  });
  it("respeita ano bissexto", () => {
    expect(proximaOcorrencia(homens, sp("2028-02-28T12:00:00")).data).toBe("2028-02-29");
  });
  it("usa o dia de São Paulo quando em UTC já é amanhã", () => {
    // Quinta 22h30 em SP = sexta 01h30 UTC: o culto (20h às 21h45) já terminou.
    expect(proximaOcorrencia(quinta, new Date("2026-12-25T01:30:00Z")).data).toBe("2026-12-31");
    // Quinta 21h30 em SP = sexta 00h30 UTC: ainda em andamento.
    expect(proximaOcorrencia(quinta, new Date("2026-12-25T00:30:00Z"))).toMatchObject({ data: "2026-12-24", emAndamento: true });
  });
  it("culto que atravessa a meia-noite continua em andamento no dia seguinte", () => {
    const vigilia = { diaSemana: 5, hora: "23:00", duracaoMin: 180 };
    expect(proximaOcorrencia(vigilia, sp("2026-12-26T01:00:00"))).toMatchObject({ data: "2026-12-25", emAndamento: true });
    expect(proximaOcorrencia(vigilia, sp("2026-12-26T02:00:00")).data).toBe("2027-01-01");
  });
  it("nunca devolve data vencida, em nenhuma hora de duas semanas", () => {
    for (let h = 0; h < 24 * 14; h++) {
      const agora = new Date(sp("2026-12-20T00:15:00").getTime() + h * 3_600_000);
      for (const c of todos) {
        const o = proximaOcorrencia(c, agora);
        expect(o.fim.getTime()).toBeGreaterThan(agora.getTime());
        expect(o.inicio.getTime() - agora.getTime()).toBeLessThanOrEqual(7 * 86_400_000);
        expect(ocorrenciaNaData(c, o.data)?.inicio.getTime()).toBe(o.inicio.getTime());
      }
    }
  });
  it("escolhe o culto mais próximo entre os quatro", () => {
    const qual = (s: string) => proximoEntre(todos, sp(s))?.culto.id;
    expect(qual("2026-12-27T09:00:00")).toBe("manha");
    expect(qual("2026-12-27T11:00:00")).toBe("manha"); // em andamento
    expect(qual("2026-12-27T12:00:00")).toBe("noite");
    expect(qual("2026-12-27T22:00:00")).toBe("homens");
    expect(qual("2026-12-29T07:00:00")).toBe("quinta");
  });
  it("lista ocorrências de sete em sete dias", () => {
    expect(proximasOcorrencias(noite, sp("2026-12-21T00:00:00"), 3).map((o) => o.data)).toEqual(["2026-12-27", "2027-01-03", "2027-01-10"]);
  });
  it("dá o mesmo resultado em qualquer fuso do servidor", () => {
    const codigo = `import { proximaOcorrencia, dataSP } from "./src/lib/tempo.ts";
      const agora = new Date("2026-12-25T02:30:00Z");
      console.log(JSON.stringify([dataSP(agora), proximaOcorrencia({ diaSemana: 4, hora: "20:00", duracaoMin: 105 }, agora), proximaOcorrencia({ diaSemana: 0, hora: "10:00", duracaoMin: 105 }, agora)]));`;
    const saidas = ["UTC", "America/Sao_Paulo", "Asia/Tokyo", "Pacific/Honolulu", "Europe/Lisbon"].map((TZ) => {
      const r = spawnSync("npx", ["tsx", "--input-type=module", "-e", codigo], { env: { ...process.env, TZ }, encoding: "utf8" });
      expect(r.status, r.stderr).toBe(0);
      return r.stdout.trim();
    });
    expect(new Set(saidas).size).toBe(1);
    expect(saidas[0]).toContain("2026-12-31T23:00:00.000Z");
  });
  it("acerta datas do antigo horário de verão", () => {
    expect(instanteDe("2018-12-20", "20:00").toISOString()).toBe("2018-12-20T22:00:00.000Z");
    expect(instanteDe("2026-12-20", "20:00").toISOString()).toBe("2026-12-20T23:00:00.000Z");
  });
});

describe("apoio de datas", () => {
  it("contagem regressiva nunca é negativa", () => {
    expect(tempoRestante(sp("2026-12-22T05:30:00"), sp("2026-12-20T04:29:58"))).toMatchObject({ dias: 2, horas: 1, minutos: 0, segundos: 2 });
    expect(tempoRestante(sp("2026-12-20T00:00:00"), sp("2026-12-21T00:00:00")).total).toBe(0);
  });
  it("formata e saúda", () => {
    expect(formatarHora("05:30")).toBe("05h30");
    expect(formatarHora("20:00")).toBe("20h");
    expect(saudacaoPorHorario(sp("2026-12-22T05:10:00"))).toBe("Bom dia");
    expect(saudacaoPorHorario(sp("2026-12-22T18:00:00"))).toBe("Boa noite");
    expect(quandoRelativo("2026-12-23", sp("2026-12-22T23:59:00"))).toBe("amanhã");
    expect(dataSP(new Date("2027-01-01T02:59:00Z"))).toBe("2026-12-31");
  });
  it("monta o calendário do mês", () => {
    const s = semanasDoMes(2026, 12);
    expect(s[0]).toEqual([null, null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"]);
    expect(s.flat().filter(Boolean)).toHaveLength(31);
    expect(s.every((x) => x.length === 7)).toBe(true);
  });
  it("recusa data que não é dia do culto ou não existe", () => {
    expect(ocorrenciaNaData(homens, "2026-12-23")).toBeNull();
    expect(ocorrenciaNaData(homens, "2026-02-31")).toBeNull();
  });
});
