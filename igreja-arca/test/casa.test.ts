import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { q, um, type Banco } from "@/lib/db";
import { semearBase, semearDemo } from "@/lib/db/seed";
import { dataSP, proximaOcorrencia, somarDias } from "@/lib/tempo";
import { contarExemplos, listarUsuarios, numerosDaCasa, removerExemplos } from "@/server/admin";
import { entrar, type Ator } from "@/server/auth";
import { cancelarInteresse, confirmarInteresse, excluirAviso, fixarAviso, listarAvisos, listarInteressados, obterAviso, proximosEncontros, salvarAviso } from "@/server/avisos";
import { atualizarConfig, obterConfig, urlComoChegar } from "@/server/config";
import { atualizarCulto, cancelarPresenca, confirmarPresenca, icsDoCulto, listarCultos, listarCultosComProxima, listarPresencasDoCulto, minhasPresencas, obterCulto } from "@/server/cultos";
import { csvEvento, csvMembros, csvPresencas, csvSolicitacoes, csvVoluntarios } from "@/server/exportar";
import { contarNaoLidas, listarNotificacoes, marcarTodasLidas } from "@/server/notificacoes";
import { calendarioDoMes, concluirTarefa, excluirTarefa, listarTarefas, minhasTarefas, salvarTarefa } from "@/server/organizacao";
import { atualizarSolicitacao, enviarSolicitacao, listarSolicitacoes, marcarPasso, minhasSolicitacoes, minhaTrilha } from "@/server/pastoral";
import { meuPerfil, meuProximoPasso } from "@/server/perfil";
import { atualizarCandidatura, candidatar, escalar, listarCandidaturas, listarEquipe, listarEscalas, minhasCandidaturas, minhasEscalas, removerDaEscala, responderEscala, salvarMinisterio } from "@/server/servir";
import { bancoDeTeste, ctx, dataFutura, falha, pessoa, recarregar } from "./apoio";

let banco: Banco;
let admin: Ator, lider: Ator, membro: Ator, visitante: Ator;
beforeAll(async () => {
  banco = await bancoDeTeste();
  admin = await pessoa("admin", "Alda Admin");
  lider = await pessoa("lider", "Lia Líder");
  membro = await pessoa("membro", "=Mauro Membro", { telefone: "+5511912345678" });
  visitante = await pessoa("visitante", "Vera Visita");
});
afterAll(() => banco.fechar());

/** O culto da vez: pode ser o que está acontecendo agora. */
const dataDe = async (id: string) => proximaOcorrencia((await obterCulto(id))!, new Date()).data;
const futuraDe = async (id: string) => dataFutura((await obterCulto(id))!);

it("nasce com os quatro cultos e os oito ministérios", async () => {
  expect((await listarCultos()).map((c) => [c.diaSemana, c.hora])).toEqual([[2, "05:30"], [4, "20:00"], [0, "10:00"], [0, "20:00"]]);
  expect(await q("select 1 from ministerios")).toHaveLength(8);
});

describe("presença", () => {
  it("confirma, atualiza, cancela e aparece na lista do admin", async () => {
    const data = await dataDe("domingo-manha");
    await falha(confirmarPresenca(null, { cultoId: "domingo-manha", data }), "nao_autenticado");
    await confirmarPresenca(membro, { cultoId: "domingo-manha", data });
    await confirmarPresenca(membro, { cultoId: "domingo-manha", data, acompanhantes: 3, criancas: 2 });
    await confirmarPresenca(visitante, { cultoId: "domingo-manha", data });
    let l = await listarPresencasDoCulto(admin, "domingo-manha", data);
    expect(l).toMatchObject({ totalEsperado: 5, totalCriancas: 2 });
    expect(l.confirmados).toHaveLength(2);
    expect((await listarCultosComProxima(membro)).find((c) => c.id === "domingo-manha")?.minhaPresenca?.acompanhantes).toBe(3);
    for (const quem of [membro, lider]) await falha(listarPresencasDoCulto(quem, "domingo-manha", data), "sem_permissao");
    await cancelarPresenca(visitante, { cultoId: "domingo-manha", data });
    await falha(cancelarPresenca(visitante, { cultoId: "domingo-manha", data }), "nao_encontrado");
    l = await listarPresencasDoCulto(admin, "domingo-manha", data);
    expect(l.totalEsperado).toBe(4);
    expect((await minhasPresencas(visitante)).proximas).toHaveLength(0);
    await confirmarPresenca(visitante, { cultoId: "domingo-manha", data }); // pode voltar atrás
    expect((await minhasPresencas(visitante)).proximas).toHaveLength(1);
  });
  it("recusa dia errado, culto passado e números impossíveis", async () => {
    const data = await dataDe("quinta");
    await falha(confirmarPresenca(membro, { cultoId: "quinta", data: somarDias(data, 1) }), "invalido");
    await falha(confirmarPresenca(membro, { cultoId: "quinta", data: somarDias(data, -7) }), "invalido");
    await falha(confirmarPresenca(membro, { cultoId: "quinta", data, acompanhantes: 1, criancas: 2 }), "invalido");
    await falha(confirmarPresenca(membro, { cultoId: "quinta", data, acompanhantes: -1 }), "invalido");
    await falha(confirmarPresenca(membro, { cultoId: "nao-existe", data }), "nao_encontrado");
  });
  it("mudança de horário acompanha quem confirmou; mudança de dia desmarca e avisa", async () => {
    const data = await futuraDe("domingo-noite");
    await confirmarPresenca(membro, { cultoId: "domingo-noite", data });
    const c = (await obterCulto("domingo-noite"))!;
    await falha(atualizarCulto(lider, { ...c, hora: "19:00" }), "sem_permissao");
    await atualizarCulto(admin, { ...c, hora: "23:30" });
    expect((await minhasPresencas(membro)).proximas.find((p) => p.cultoId === "domingo-noite")?.inicio.toISOString()).toMatch(/T02:30/);
    await atualizarCulto(admin, { ...c, diaSemana: 6 });
    expect((await minhasPresencas(membro)).proximas.some((p) => p.cultoId === "domingo-noite")).toBe(false);
    expect((await listarNotificacoes(membro)).some((n) => n.titulo.includes("mudou de dia"))).toBe(true);
    await atualizarCulto(admin, { ...c });
  });
  it("gera o .ics no horário certo", async () => {
    const data = await dataDe("homens");
    expect((await icsDoCulto("homens", data)).conteudo).toContain(`DTSTART:${data.replace(/-/g, "")}T083000Z`);
    await falha(icsDoCulto("homens", somarDias(data, 1)), "invalido");
  });
  it("lembra do culto uma única vez nas 24h anteriores", async () => {
    const p = await pessoa("membro");
    const inicio = new Date(Date.now() + 3 * 3_600_000);
    await q("insert into presencas (id, usuario_id, culto_id, data, inicio_em) values ('lembrete-1',$1,'quinta',$2,$3)", [p.id, dataSP(inicio), inicio]);
    expect(await contarNaoLidas(p)).toBe(1);
    await marcarTodasLidas(p);
    expect(await contarNaoLidas(p)).toBe(0);
    await q("delete from presencas where id = 'lembrete-1'");
  });
});

describe("avisos", () => {
  const futuro = somarDias(dataSP(new Date()), 10);
  it("só admin publica, edita, fixa e exclui; todos leem", async () => {
    const novo = { titulo: "Tarde das mulheres", texto: "Venha com a gente", categoria: "mulheres" as const, eventoData: futuro, eventoHora: "16:00", permiteInteresse: true };
    for (const quem of [membro, lider]) await falha(salvarAviso(quem, novo), "sem_permissao");
    const a = await salvarAviso(admin, novo);
    expect(a.eventoEm?.toISOString()).toBe(`${futuro}T19:00:00.000Z`);
    expect((await listarNotificacoes(visitante)).filter((n) => n.link === `/avisos/${a.id}`)).toHaveLength(1);
    await salvarAviso(admin, { ...novo, id: a.id, titulo: "Tarde das mulheres da Arca" });
    expect((await listarNotificacoes(visitante)).filter((n) => n.link === `/avisos/${a.id}`)).toHaveLength(1);
    expect((await listarAvisos(null, { busca: "da arca" }))[0]?.id).toBe(a.id);
    await falha(fixarAviso(lider, { id: a.id, fixado: true }), "sem_permissao");
    await falha(excluirAviso(lider, { id: a.id }), "sem_permissao");
    await falha(confirmarInteresse(null, { avisoId: a.id }), "nao_autenticado");
    expect(await confirmarInteresse(membro, { avisoId: a.id, acompanhantes: 2 })).toMatchObject({ euVou: true, totalInteressados: 3 });
    expect((await proximosEncontros(membro)).map((x) => x.id)).toContain(a.id);
    await falha(listarInteressados(lider, a.id), "sem_permissao");
    expect(await listarInteressados(admin, a.id)).toHaveLength(1);
    expect((await csvEvento(admin, a.id)).conteudo).toContain("'=Mauro Membro;2;'+5511912345678");
    await cancelarInteresse(membro, { avisoId: a.id });
    expect((await obterAviso(membro, a.id))?.euVou).toBe(false);
    await excluirAviso(admin, { id: a.id });
    expect(await obterAviso(null, a.id)).toBeNull();
  });
  it("rascunho só aparece para admin; evento exige data", async () => {
    const r = await salvarAviso(admin, { titulo: "Rascunho", texto: "Ainda escrevendo", categoria: "aviso", publicado: false });
    for (const quem of [null, membro, lider]) {
      expect(await obterAviso(quem, r.id)).toBeNull();
      expect((await listarAvisos(quem, { incluirRascunhos: true })).some((x) => x.id === r.id)).toBe(false);
    }
    expect((await listarAvisos(admin, { incluirRascunhos: true })).some((x) => x.id === r.id)).toBe(true);
    await falha(salvarAviso(admin, { titulo: "Sem data", texto: "Faltou a data", categoria: "evento", permiteInteresse: true }), "invalido");
    await falha(salvarAviso(admin, { titulo: "Data ruim", texto: "Dia que não existe", categoria: "evento", eventoData: "2027-02-31", eventoHora: "10:00" }), "invalido");
  });
});

describe("servir", () => {
  it("da inscrição à escala confirmada", async () => {
    const p = await pessoa("visitante", "Caio Câmera");
    const inscricao = { ministerioId: "midia", disponibilidade: ["domingo-manha", "Sábado à tarde"], motivo: "Gosto de fotografia", telefone: "11912345678" };
    await falha(candidatar(null, inscricao), "nao_autenticado");
    const { id } = await candidatar(p, inscricao);
    await falha(candidatar(p, inscricao), "conflito");
    for (const quem of [p, lider]) await falha(listarCandidaturas(quem), "sem_permissao");
    expect((await listarCandidaturas(admin))[0]?.disponibilidadeTexto).toBe("Culto da Manhã, Sábado à tarde");
    const data = await futuraDe("domingo-manha");
    const vaga = { cultoId: "domingo-manha", data, ministerioId: "midia", usuarioId: p.id, funcao: "Câmera 1" };
    await falha(escalar(lider, vaga), "invalido"); // ainda não é da equipe
    await falha(atualizarCandidatura(lider, { id, status: "aprovada" }), "sem_permissao");
    await atualizarCandidatura(admin, { id, status: "em_conversa", recado: "Vamos tomar um café?" });
    expect((await minhasCandidaturas(p))[0]).toMatchObject({ status: "em_conversa", recadoLideranca: "Vamos tomar um café?" });
    await atualizarCandidatura(admin, { id, status: "aprovada" });
    expect((await recarregar(p)).papel).toBe("voluntario");
    expect(await listarEquipe(lider, "midia")).toHaveLength(1);
    await falha(listarEquipe(membro, "midia"), "sem_permissao");
    await falha(escalar(membro, vaga), "sem_permissao");
    const e = await escalar(lider, vaga);
    await falha(escalar(lider, vaga), "conflito");
    await falha(responderEscala(membro, { id: e.id, resposta: "confirmada" }), "nao_encontrado");
    await responderEscala(p, { id: e.id, resposta: "confirmada" });
    expect((await minhasEscalas(p))[0]).toMatchObject({ status: "confirmada", funcao: "Câmera 1" });
    const daquele = async (quem: Ator | null) => (await listarEscalas(quem)).find((x) => x.culto.id === "domingo-manha" && x.ocorrencia.data === data)!.equipes.find((x) => x.ministerio.id === "midia")!;
    expect(await daquele(membro)).toMatchObject({ total: 1, pessoas: [{ nome: "Caio Câmera" }] });
    for (const quem of [null, visitante]) expect(await daquele(quem)).toMatchObject({ total: 1, pessoas: [] });
    await responderEscala(p, { id: e.id, resposta: "recusada" });
    expect((await listarNotificacoes(lider)).some((n) => n.titulo.includes("não vai poder"))).toBe(true);
    await falha(removerDaEscala(membro, { id: e.id }), "sem_permissao");
    await removerDaEscala(lider, { id: e.id });
    expect(await minhasEscalas(p)).toHaveLength(0);
  });
  it("só admin edita ministérios", async () => {
    await falha(salvarMinisterio(lider, { id: "kids", nome: "Kids" }), "sem_permissao");
    expect((await salvarMinisterio(admin, { nome: "Teatro" })).liderNome).toBe("Liderança do ministério");
  });
});

describe("pastoral e trilha", () => {
  it("chega ao admin, muda de status e avança a jornada", async () => {
    const p = await pessoa("visitante", "Nina Nova");
    await enviarSolicitacao(p, { tipo: "batismo", telefone: "11912345678", dados: { "Já participou de um culto?": true } });
    await falha(enviarSolicitacao(p, { tipo: "batismo", telefone: "11912345678" }), "conflito");
    await enviarSolicitacao(p, { tipo: "membresia", telefone: "11912345678" });
    for (const quem of [p, lider]) await falha(listarSolicitacoes(quem), "sem_permissao");
    const [batismo] = await listarSolicitacoes(admin, { tipo: "batismo" });
    const [membresia] = await listarSolicitacoes(admin, { tipo: "membresia" });
    expect((await minhaTrilha(p)).find((x) => x.passo === "batismo")).toMatchObject({ concluido: false, emAndamento: true });
    await falha(atualizarSolicitacao(lider, { id: batismo!.id, status: "concluido" }), "sem_permissao");
    await atualizarSolicitacao(admin, { id: batismo!.id, status: "em_conversa", anotacao: "Anotação reservada" });
    await atualizarSolicitacao(admin, { id: batismo!.id, status: "concluido" });
    expect((await listarSolicitacoes(admin, { tipo: "batismo" }))[0]?.anotacao).toBe("Anotação reservada");
    expect(JSON.stringify(await minhasSolicitacoes(p))).not.toContain("Anotação reservada");
    await atualizarSolicitacao(admin, { id: membresia!.id, status: "concluido" });
    expect((await recarregar(p)).papel).toBe("membro");
    expect((await minhaTrilha(p)).find((x) => x.passo === "batismo")).toMatchObject({ concluido: true, podeDesmarcar: false });
    expect((await meuProximoPasso(p)).tipo).toBe("primeiro_culto");
    await marcarPasso(p, { passo: "primeiro_culto", concluido: true });
    expect((await meuProximoPasso(p)).tipo).toBe("conversa_pastoral");
    await marcarPasso(p, { passo: "primeiro_culto", concluido: false });
    expect((await meuPerfil(p)).trilha[0]?.concluido).toBe(false);
  });
});

describe("próximo passo", () => {
  it("inscrição só recebida não vira escala, e cada recado diz qual pedido chegou", async () => {
    const p = await pessoa("membro", "Nina Nova");
    const base = { disponibilidade: ["quinta"], motivo: "Quero ajudar", telefone: "11912345678" };
    await candidatar(p, { ...base, ministerioId: "louvor" });
    await enviarSolicitacao(p, { tipo: "batismo", telefone: "11912345678" });
    await enviarSolicitacao(p, { tipo: "membresia", telefone: "11912345678" });
    const { proximoPasso, trilha } = await meuPerfil(p);
    expect(JSON.stringify([proximoPasso, trilha])).not.toMatch(/Ver minha escala|Ver a minha escala/);
    const titulos = (await listarNotificacoes(p)).filter((n) => n.titulo.startsWith("Recebemos o seu pedido")).map((n) => n.titulo);
    expect(titulos).toHaveLength(2);
    expect(new Set(titulos).size).toBe(2);
  });
  it("id com caractere nulo é só um id que não existe", async () => {
    expect(await obterCulto("quinta\0")).toBeNull();
  });
});

describe("organização", () => {
  it("tarefas: liderança cria, responsável conclui", async () => {
    const v = await pessoa("voluntario", "Vando Voluntário");
    await falha(salvarTarefa(v, { titulo: "Comprar café" }), "sem_permissao");
    await falha(listarTarefas(membro), "sem_permissao");
    const { id } = await salvarTarefa(lider, { titulo: "Comprar café", responsavelId: v.id, prazo: somarDias(dataSP(new Date()), -1) });
    expect((await minhasTarefas(v))[0]).toMatchObject({ atrasada: true, responsavelNome: "Vando Voluntário" });
    await falha(concluirTarefa(membro, { id, concluida: true }), "nao_encontrado");
    await concluirTarefa(v, { id, concluida: true });
    expect((await listarTarefas(lider)).concluidas).toHaveLength(1);
    await concluirTarefa(lider, { id, concluida: false });
    await excluirTarefa(lider, { id });
    expect((await listarTarefas(lider)).abertas).toHaveLength(0);
  });
  it("calendário traz cultos recorrentes e eventos publicados", async () => {
    await salvarAviso(admin, { titulo: "Virada", texto: "Vamos juntos", categoria: "evento", eventoData: "2027-01-31", eventoHora: "23:00", eventoFimHora: "01:00" });
    const m = await calendarioDoMes(2027, 1);
    const dias = m.semanas.flat().filter((d) => d !== null);
    expect(dias).toHaveLength(31);
    expect(dias.flatMap((d) => d.itens).filter((i) => i.tipo === "culto")).toHaveLength(4 + 4 + 5 + 5);
    expect(dias.at(-1)?.itens.map((i) => i.titulo)).toEqual(["Culto da Manhã", "Culto da Noite", "Virada"]);
    expect(m.anterior).toEqual({ ano: 2026, mes: 12 });
    expect((await calendarioDoMes(Number.NaN, 99)).semanas.length).toBeGreaterThan(3);
  });
});

describe("configurações", () => {
  it("endereço começa vazio e só admin preenche", async () => {
    expect(urlComoChegar(await obterConfig())).toBeNull();
    await falha(atualizarConfig(lider, { endereco: "Rua X" }), "sem_permissao");
    await falha(atualizarConfig(admin, { linkMapa: "javascript:alert(1)" }), "invalido");
    const c = await atualizarConfig(admin, { endereco: "Rua de Teste, 10", whatsapp: "+55 (11) 91234-5678", instagram: "@igrejaarcaa" });
    expect(c).toMatchObject({ whatsapp: "5511912345678", instagram: "igrejaarcaa" });
    expect(urlComoChegar(c)).toContain("Rua%20de%20Teste");
  });
});

describe("CSV", () => {
  it("só admin exporta, com BOM e sem fórmula ativa", async () => {
    const data = await dataDe("domingo-manha");
    const presenca = await csvPresencas(admin, "domingo-manha", data);
    expect(presenca.nomeArquivo).toBe(`arca-presenca-domingo-manha-${data}.csv`);
    expect(presenca.conteudo.startsWith("\uFEFFNome;Acompanhantes;")).toBe(true);
    expect(presenca.conteudo).toContain("\r\n'=Mauro Membro;3;2;4;'+5511912345678;");
    expect(presenca.conteudo).toContain("Total esperado;3;2;5");
    expect((await csvMembros(admin)).conteudo).toContain("Vera Visita");
    expect((await csvVoluntarios(admin)).conteudo).toContain("Culto da Manhã, Sábado à tarde");
    expect((await csvSolicitacoes(admin, "batismo")).conteudo).toContain("Já participou de um culto?: Sim");
    await falha(csvSolicitacoes(admin, "outro"), "invalido");
    for (const quem of [null, membro, lider]) {
      const codigo = quem ? "sem_permissao" : "nao_autenticado";
      await falha(csvPresencas(quem, "domingo-manha", data), codigo);
      await falha(csvMembros(quem), codigo);
      await falha(csvVoluntarios(quem), codigo);
      await falha(csvSolicitacoes(quem), codigo);
      await falha(csvEvento(quem, "x"), codigo);
    }
  });
});

describe("seed de demonstração", () => {
  it("é idempotente, permite login, tudo marcado como exemplo e removível sem voltar", async () => {
    expect(await semearBase(banco)).toBe(false);
    expect(await semearDemo(banco)).toBe(true);
    expect(await semearDemo(banco)).toBe(false);
    expect((await entrar({ email: "membro@igrejaarca.exemplo", senha: "ArcaMembro2026" }, ctx)).ator.papel).toBe("membro");
    const { ator: demo } = await entrar({ email: "admin@igrejaarca.exemplo", senha: "ArcaAdmin2026" }, ctx);
    const n = await numerosDaCasa(demo);
    expect(n.exemplos.testemunhos).toBeGreaterThanOrEqual(8);
    expect(n).toMatchObject({ testemunhosPendentes: 1, comentariosPendentes: 1 });
    expect(n.proximoCulto?.confirmacoes).toBeGreaterThan(0);
    expect(await q("select 1 from testemunhos where not exemplo or autor_id is not null")).toHaveLength(0);
    // Nenhum evento de exemplo nasce vencido.
    expect(await q("select 1 from avisos where exemplo and evento_em < now()")).toHaveLength(0);
    // O perfil da conta demo abre completo.
    const { ator: m } = await entrar({ email: "membro@igrejaarca.exemplo", senha: "ArcaMembro2026" }, ctx);
    expect((await meuPerfil(m)).presencas.anteriores).toHaveLength(1);
    expect((await listarUsuarios(demo, { busca: "demonstracao" })).total).toBe(2);

    await falha(removerExemplos(lider, {}), "sem_permissao");
    await removerExemplos(admin, { incluirContasDemo: true });
    expect(await contarExemplos(admin)).toMatchObject({ total: 0, contasDemo: 0 });
    expect(await semearDemo(banco)).toBe(false);
    expect((await um<{ n: number }>("select count(*)::int as n from testemunhos"))?.n).toBe(0);
    expect(await q("select 1 from usuarios where id = $1", [membro.id])).toHaveLength(1);
  });
});
