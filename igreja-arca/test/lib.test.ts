import { describe, expect, it } from "vitest";
import { normalizar, padraoBusca } from "@/lib/busca";
import { caminhoSeguro } from "@/lib/caminho";
import { gerarCsv } from "@/lib/csv";
import { gerarIcs } from "@/lib/ics";
import { semRepetir } from "@/lib/fotos";
import { haQuantoTempo } from "@/lib/tempo";
import { versiculoDoDia } from "@/lib/versiculos";

describe("CSV", () => {
  it("neutraliza fórmulas, inclusive após espaços", () => {
    const csv = gerarCsv(["a"], [["=1+1"], ["+55 11"], ["-2"], ["@x"], ["  =HYPERLINK(1)"], ["\t=1"], [-2]]);
    expect(csv).toBe("\uFEFFa\r\n'=1+1\r\n'+55 11\r\n'-2\r\n'@x\r\n'  =HYPERLINK(1)\r\n'\t=1\r\n-2\r\n");
  });
  it("escapa aspas, separador e quebras", () => {
    expect(gerarCsv(["n"], [['Ana "Nina"; Lima\nSilva']])).toContain('"Ana ""Nina""; Lima\nSilva"');
  });
});

describe("caminho de volta", () => {
  it("só aceita caminhos internos", () => {
    expect(caminhoSeguro("/cultos?x=1#a")).toBe("/cultos?x=1#a");
    for (const ruim of ["//mal.com", "https://mal.com", "/\\mal.com", "/\tmal", "javascript:alert(1)", "/..//mal.com", "/api/meus-dados", "/entrar?voltar=/entrar", "", null]) expect(caminhoSeguro(ruim)).toBe("/");
  });
});

describe("busca", () => {
  it("ignora acento e neutraliza curingas", () => {
    expect(normalizar("ORAÇÃO")).toBe("oracao");
    expect(padraoBusca("100%_a")).toBe("%100\\%\\_a%");
  });
});

describe(".ics", () => {
  it("dobra linhas em 75 bytes e escapa o texto", () => {
    const { conteudo } = gerarIcs({ uid: "x", nomeArquivo: "x.ics", titulo: "Comunhão; café, pão", descricao: "é".repeat(200) + "\nfim", inicio: new Date("2026-12-22T08:30:00Z"), fim: new Date("2026-12-22T09:30:00Z") });
    expect(conteudo).toContain("DTSTART:20261222T083000Z");
    expect(conteudo).toContain("SUMMARY:Comunhão\\; café\\, pão");
    for (const l of conteudo.split("\r\n")) expect(Buffer.byteLength(l)).toBeLessThanOrEqual(75);
    expect(conteudo.replace(/\r\n /g, "")).toContain("é".repeat(200) + "\\nfim");
  });
});

it("o versículo do dia muda à meia-noite de São Paulo e é sempre identificado", () => {
  const a = versiculoDoDia(new Date("2026-12-22T02:59:00Z"));
  const b = versiculoDoDia(new Date("2026-12-22T03:00:00Z"));
  expect(a.referencia).not.toBe(b.referencia);
  expect(b.fonte).toBe("paráfrase livre");
});

it("um minuto é um minuto, e dois são minutos", () => {
  const agora = new Date("2026-12-22T12:00:00Z");
  const ha = (min: number) => haQuantoTempo(new Date(agora.getTime() - min * 60_000), agora);
  expect([ha(1.6), ha(2)]).toEqual(["há 1 minuto", "há 2 minutos"]);
});

it("as fotos de uma tela não se repetem enquanto houver outra", () => {
  const r = semRepetir(["hero", "alegria"], { a: ["alegria", "familia"], b: ["familia", "hero"], c: ["voz"] });
  expect(r.a).toBe("familia");
  expect(new Set(["hero", "alegria", ...Object.values(r)]).size).toBe(5);
});
