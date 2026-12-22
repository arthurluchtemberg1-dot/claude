import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { q, type Banco } from "@/lib/db";
import { arrumarTelefone, digitosComDdi, linkWhatsapp } from "@/lib/telefone";
import { proximaOcorrencia, somarDias, dataSP } from "@/lib/tempo";
import { alterarPapel, excluirUsuario } from "@/server/admin";
import { cadastrar, pedirRedefinicao, podeVerPrivados, type Ator } from "@/server/auth";
import { confirmarInteresse, excluirAviso, salvarAviso } from "@/server/avisos";
import { atualizarConfig, urlWhatsapp } from "@/server/config";
import { atualizarCulto, confirmarPresenca, obterCulto } from "@/server/cultos";
import { csvMembros, csvSolicitacoes, csvVoluntarios } from "@/server/exportar";
import { listarNotificacoes } from "@/server/notificacoes";
import { criarPedido, listarPedidosPrivados, obterPedido } from "@/server/oracao";
import { listarTarefas, salvarTarefa } from "@/server/organizacao";
import { enviarSolicitacao } from "@/server/pastoral";
import { adicionarNaEquipe, candidatar, escalar, responderEscala } from "@/server/servir";
import { editarTestemunho, enviarTestemunho, excluirTestemunho, moderarTestemunho } from "@/server/testemunhos";
import { bancoDeTeste, ctx, dataFutura, falha, pessoa, recarregar } from "./apoio";

let banco: Banco;
let admin: Ator, lider: Ator, membro: Ator;
beforeAll(async () => {
  banco = await bancoDeTeste();
  admin = await pessoa("admin", "Alda Admin");
  lider = await pessoa("lider", "Lia Líder");
  membro = await pessoa("membro", "Mauro Membro");
});
afterAll(() => banco.fechar());
const historia = "Foi uma longa caminhada, mas hoje posso contar o que Deus fez por mim.";
const FONE = "11912345678";

describe("telefone", () => {
  it("vira sempre um número que o WhatsApp entende", () => {
    for (const t of ["(011) 91234-5678", "(11) 91234-5678", "011912345678", "+55 (011) 91234-5678", "55 11 91234-5678", "0055 11 91234-5678", "0 15 11 91234-5678"]) {
      expect(linkWhatsapp(t), t).toBe("https://wa.me/5511912345678");
    }
    expect(digitosComDdi("(055) 3222-1234")).toBe("555532221234"); // DDD 55, Santa Maria
    expect(digitosComDdi("(55) 99999-1234")).toBe("5555999991234");
    expect(digitosComDdi("+351 912 345 678")).toBe("351912345678");
    for (const t of ["", "0119123456", "91234-5678"]) expect(linkWhatsapp(t), t).toBeNull();
    expect(arrumarTelefone("(011) 91234-5678")).toBe("(11) 91234-5678");
    expect(arrumarTelefone(" +5511912345678 ")).toBe("+5511912345678");
  });
  it("é arrumado ao salvar, no cadastro e nas configurações", async () => {
    const { ator } = await cadastrar({ nome: "Zilda Zero", email: "zero@x.br", telefone: "(011) 91234-5678", senha: "Segredo123", consentimento: true }, ctx);
    expect(ator.telefone).toBe("(11) 91234-5678");
    const cfg = await atualizarConfig(admin, { whatsapp: "(011) 91234-5678" });
    expect(cfg.whatsapp).toBe("5511912345678");
    expect(urlWhatsapp({ ...cfg, whatsapp: "011912345678" })).toBe("https://wa.me/5511912345678"); // salvo por versão antiga
    const fora = await atualizarConfig(admin, { whatsapp: "+1 415 555 2671" });
    expect(urlWhatsapp(fora)).toBe("https://wa.me/14155552671");
    await falha(atualizarConfig(admin, { whatsapp: "1234" }), "invalido");
  });
});

describe("envios ao mesmo tempo", () => {
  it("não duplicam inscrição nem pedido à liderança", async () => {
    const p = await pessoa("membro", "Duda Dois Toques");
    const inscricoes = await Promise.allSettled([1, 2, 3, 4].map(() => candidatar(p, { ministerioId: "kids", disponibilidade: ["quinta"], motivo: "Amo crianças demais", telefone: FONE })));
    const pedidos = await Promise.allSettled([1, 2, 3, 4].map(() => enviarSolicitacao(p, { tipo: "batismo", telefone: FONE })));
    for (const r of [inscricoes, pedidos]) {
      expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
      for (const x of r) if (x.status === "rejected") expect(x.reason).toMatchObject({ codigo: "conflito" });
    }
    const citam = await q("select 1 from notificacoes where usuario_id = $1 and sobre_usuario_id = $2", [admin.id, p.id]);
    expect(citam).toHaveLength(2);
  });
});

describe("pedidos reservados", () => {
  it("quem voltou a visitante não lê nem é avisado, mesmo ainda na equipe de Intercessão", async () => {
    const p = await pessoa("membro", "Ivo Intercessor");
    await adicionarNaEquipe(admin, { ministerioId: "intercessao", usuarioId: p.id });
    expect(podeVerPrivados(await recarregar(p))).toBe(true);
    await alterarPapel(admin, { usuarioId: p.id, papel: "visitante" });
    const visitante = await recarregar(p);
    expect(visitante.intercessor).toBe(true);
    const { id } = await criarPedido(membro, { texto: "Assunto muito delicado", privado: true });
    expect(await obterPedido(visitante, id)).toBeNull();
    await falha(listarPedidosPrivados(visitante), "sem_permissao");
    expect((await listarNotificacoes(visitante)).some((n) => n.link.includes("reservados"))).toBe(false);
  });
});

describe("apagar leva junto o que cita", () => {
  it("excluir a conta não deixa o nome em nenhuma notificação", async () => {
    const { ator } = await cadastrar({ nome: "Quitéria Quevedo", email: "quiteria@x.br", telefone: FONE, senha: "Segredo123", consentimento: true }, ctx);
    await pedirRedefinicao({ email: "quiteria@x.br" }, ctx, null);
    await candidatar(ator, { ministerioId: "midia", disponibilidade: ["quinta"], motivo: "Gosto de câmera", telefone: FONE });
    await enviarSolicitacao(ator, { tipo: "membresia", telefone: FONE });
    await adicionarNaEquipe(admin, { ministerioId: "midia", usuarioId: ator.id });
    const data = proximaOcorrencia((await obterCulto("quinta"))!, new Date()).data;
    const e = await escalar(lider, { cultoId: "quinta", data: somarDias(data, 7), ministerioId: "midia", usuarioId: ator.id });
    await responderEscala(ator, { id: e.id, resposta: "recusada" });
    await enviarTestemunho(ator, { titulo: "O dia de Quitéria", categoria: "cura", historia });
    const sobra = async () => (await q<{ titulo: string; texto: string }>("select titulo, texto from notificacoes")).filter((n) => /Quit[ée]ria/.test(n.titulo + n.texto));
    expect((await sobra()).length).toBeGreaterThanOrEqual(6);
    await excluirUsuario(admin, { usuarioId: ator.id });
    expect(await sobra()).toEqual([]);
  });
  it("apagar o testemunho não deixa o título", async () => {
    const { id } = await enviarTestemunho(membro, { titulo: "Título inconfundível", categoria: "cura", historia });
    await moderarTestemunho(admin, { id, decisao: "recusado", motivo: "Vamos conversar" });
    await moderarTestemunho(admin, { id, decisao: "aprovado" });
    const sobra = () => q("select 1 from notificacoes where texto like '%inconfundível%'");
    expect(await sobra()).toHaveLength(3);
    await excluirTestemunho(membro, { id });
    expect(await sobra()).toHaveLength(0);
  });
});

describe("mudanças na agenda", () => {
  it("culto fora da agenda tem recado próprio, para quem confirmou e para quem serve", async () => {
    const p = await pessoa("membro", "Caio Confirmado");
    await adicionarNaEquipe(admin, { ministerioId: "midia", usuarioId: p.id });
    const c = (await obterCulto("homens"))!;
    const data = dataFutura(c);
    await confirmarPresenca(p, { cultoId: c.id, data });
    await escalar(lider, { cultoId: c.id, data: somarDias(data, 7), ministerioId: "midia", usuarioId: p.id });
    await atualizarCulto(admin, { ...c, ativo: false });
    const lidas = JSON.stringify(await listarNotificacoes(p));
    expect(lidas).not.toMatch(/mudou de dia|Confira a nova data|nova escala/);
    expect(lidas.match(/saiu da agenda/g)).toHaveLength(2);
    await atualizarCulto(admin, c);
  });
  it("culto que já começou não vira cancelamento: a presença fica e ninguém é avisado", async () => {
    const p = await pessoa("membro", "Ana Já Chegou");
    const c = (await obterCulto("homens"))!;
    const { data } = proximaOcorrencia(c, new Date());
    await q("insert into presencas (id, usuario_id, culto_id, data, inicio_em, status) values ('ja', $1, $2, $3, $4, 'confirmada')", [p.id, c.id, data, new Date(Date.now() - 600_000)]);
    await atualizarCulto(admin, { ...c, ativo: false });
    expect(await listarNotificacoes(p)).toEqual([]);
    expect(await q("select status from presencas where id = 'ja'")).toEqual([{ status: "confirmada" }]);
    await atualizarCulto(admin, c);
  });
  it("excluir um encontro que ainda vai acontecer avisa quem confirmou", async () => {
    const base = { titulo: "Café das famílias", texto: "Venha com a gente", categoria: "evento" as const, eventoHora: "16:00", permiteInteresse: true };
    const a = await salvarAviso(admin, { ...base, eventoData: somarDias(dataSP(new Date()), 9) });
    await confirmarInteresse(membro, { avisoId: a.id });
    await excluirAviso(admin, { id: a.id });
    const cancelados = (quem: Ator) => listarNotificacoes(quem).then((l) => l.filter((n) => n.titulo === "Cancelado: Café das famílias"));
    expect(await cancelados(membro)).toHaveLength(1);
    expect((await listarNotificacoes(membro)).some((n) => n.link === `/avisos/${a.id}`)).toBe(false);
    expect(await cancelados(lider)).toHaveLength(0);
    // Encontro que já passou sai em silêncio.
    const b = await salvarAviso(admin, { ...base, titulo: "Já foi", eventoData: somarDias(dataSP(new Date()), 9) });
    await confirmarInteresse(membro, { avisoId: b.id });
    await q("update avisos set evento_em = now() - interval '3 days' where id = $1", [b.id]);
    await excluirAviso(admin, { id: b.id });
    expect((await listarNotificacoes(membro)).some((n) => n.titulo.includes("Já foi"))).toBe(false);
  });
});

describe("conteúdo de exemplo", () => {
  it("tarefa editada passa a ser da casa; testemunho editado continua fictício", async () => {
    await q("insert into tarefas (id, titulo, exemplo) values ('t-ex','Comprar café', true)");
    await salvarTarefa(lider, { id: "t-ex", titulo: "Comprar café e pão" });
    expect((await listarTarefas(lider)).abertas.find((t) => t.id === "t-ex")?.exemplo).toBe(false);
    await q("insert into testemunhos (id, titulo, historia, categoria, exemplo) values ('h-ex','Exemplo','...','cura', true)");
    await editarTestemunho(admin, { id: "h-ex", titulo: "Exemplo corrigido", categoria: "cura", historia });
    expect(await q("select exemplo from testemunhos where id = 'h-ex'")).toEqual([{ exemplo: true }]);
  });
});

describe("CSV", () => {
  it("traz todas as linhas, além do corte das telas", async () => {
    await q("insert into usuarios (id, nome, email, senha_hash) select 'm' || n, 'Pessoa ' || n, 'm' || n || '@x.br', 'x' from generate_series(1, 5100) n");
    await q("insert into candidaturas (id, usuario_id, ministerio_id, motivo, telefone) select 'c' || n, 'm' || n, 'kids', 'quero servir', '11' from generate_series(1, 620) n");
    await q("insert into solicitacoes_pastorais (id, usuario_id, tipo) select 's' || n, 'm' || n, 'conversa' from generate_series(1, 620) n");
    const linhas = (csv: string) => csv.trimEnd().split("\r\n").length - 1;
    expect(linhas((await csvMembros(admin)).conteudo)).toBe((await q("select 1 from usuarios")).length);
    expect(linhas((await csvVoluntarios(admin)).conteudo)).toBe((await q("select 1 from candidaturas")).length);
    expect(linhas((await csvSolicitacoes(admin, "conversa")).conteudo)).toBe(620);
  });
});
