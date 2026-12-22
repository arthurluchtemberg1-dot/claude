import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { q, type Banco } from "@/lib/db";
import type { Ator } from "@/server/auth";
import { lerFoto, salvarFoto } from "@/server/fotos";
import { listarNotificacoes } from "@/server/notificacoes";
import { arquivarPedido, comentarPedido, criarPedido, excluirPedido, listarComentariosAdmin, listarPedidos, listarPedidosAdmin, listarPedidosPrivados, marcarRespondido, moderarComentario, obterPedido, orarPor } from "@/server/oracao";
import { atualizarPerfil } from "@/server/perfil";
import { adicionarNaEquipe, removerDaEquipe } from "@/server/servir";
import { alternarGloria, destacarTestemunho, enviarTestemunho, excluirTestemunho, listarTestemunhos, listarTestemunhosAdmin, meusTestemunhos, moderarTestemunho, obterTestemunho, rascunhoDoPedido, testemunhoEmDestaque } from "@/server/testemunhos";
import { bancoDeTeste, falha, pessoa, recarregar } from "./apoio";

let banco: Banco;
let admin: Ator, lider: Ator, membro: Ator, autor: Ator, intercessor: Ator;
beforeAll(async () => {
  banco = await bancoDeTeste();
  admin = await pessoa("admin", "Alda Admin");
  lider = await pessoa("lider", "Lia Líder");
  membro = await pessoa("membro", "Mauro Membro");
  autor = await pessoa("membro", "Zuleica Segredo");
  intercessor = await pessoa("membro", "Ivo Intercessor");
  await adicionarNaEquipe(admin, { ministerioId: "intercessao", usuarioId: intercessor.id });
  intercessor = await recarregar(intercessor);
});
afterAll(() => banco.fechar());

/** Nada no pacote pode apontar para a pessoa. */
function naoRevela(pacote: unknown, quem: Ator, extras: string[] = []) {
  const json = JSON.stringify(pacote);
  for (const pista of [quem.id, "Zuleica", "Segredo", quem.email, quem.telefone, ...extras]) expect(json).not.toContain(pista);
}
const imagem = () => sharp({ create: { width: 900, height: 600, channels: 3, background: "#B98A4E" } }).withExif({ IFD0: { Artist: "Zuleica Segredo" } }).jpeg().toBuffer();
const historia = "Foi uma longa caminhada, mas hoje posso contar o que Deus fez por mim.";

describe("pedido de oração privado", () => {
  let id: string;
  beforeAll(async () => {
    id = (await criarPedido(autor, { texto: "Assunto muito delicado da minha casa", privado: true, urgente: true })).id;
  });
  it("não sai no mural de ninguém", async () => {
    for (const quem of [null, membro, autor, lider, admin]) {
      for (const filtro of ["recentes", "urgentes", "respondidos"] as const) expect(JSON.stringify(await listarPedidos(quem, { filtro }))).not.toContain(id);
    }
  });
  it("abre só para autor, liderança e intercessão", async () => {
    for (const quem of [autor, lider, admin, intercessor]) expect((await obterPedido(quem, id))?.texto).toContain("delicado");
    for (const quem of [null, membro]) expect(await obterPedido(quem, id)).toBeNull();
    await falha(listarPedidosPrivados(null), "nao_autenticado");
    await falha(listarPedidosPrivados(membro), "sem_permissao");
    expect(await listarPedidosPrivados(intercessor)).toHaveLength(1);
  });
  it("membro comum não ora nem comenta por id adivinhado, e recebe a mesma resposta de um id inexistente", async () => {
    const a = await falha(orarPor(membro, { id }), "nao_encontrado");
    const b = await falha(orarPor(membro, { id: "nao-existe" }), "nao_encontrado");
    expect(a.message).toBe(b.message);
    await falha(comentarPedido(membro, { pedidoId: id, texto: "Oi, vi seu pedido" }), "nao_encontrado");
    await falha(marcarRespondido(lider, { id }), "nao_encontrado");
    await falha(excluirPedido(lider, { id }), "nao_encontrado");
  });
  it("a notificação para a intercessão não repete o conteúdo nem o nome", async () => {
    const n = await listarNotificacoes(intercessor);
    expect(n.some((x) => x.link === "/oracao?ver=reservados")).toBe(true);
    expect(JSON.stringify(n)).not.toMatch(/delicado|Zuleica/);
    expect(JSON.stringify(await listarNotificacoes(membro))).not.toContain(id);
  });
  it("quem sai da intercessão perde o acesso", async () => {
    await removerDaEquipe(admin, { ministerioId: "intercessao", usuarioId: intercessor.id });
    expect(await obterPedido(await recarregar(intercessor), id)).toBeNull();
  });
});

describe("pedido anônimo público", () => {
  it("não revela o autor nem quando ele mesmo comenta", async () => {
    const foto = await salvarFoto(autor, await imagem(), "avatar");
    await atualizarPerfil(autor, { nome: autor.nome, telefone: autor.telefone, fotoId: foto.id });
    autor = await recarregar(autor);
    const { id } = await criarPedido(autor, { texto: "Peço oração por coragem", privado: false, anonimo: true });
    await comentarPedido(autor, { pedidoId: id, texto: "Obrigada por orarem" });
    const [c] = await listarComentariosAdmin(admin);
    await falha(moderarComentario(lider, { id: c!.id, decisao: "aprovado" }), "sem_permissao");
    expect((await obterPedido(membro, id))?.listaComentarios).toHaveLength(0);
    await moderarComentario(admin, { id: c!.id, decisao: "aprovado" });
    for (const quem of [null, membro, lider]) {
      naoRevela(await listarPedidos(quem), autor, [foto.id]);
      const p = await obterPedido(quem, id);
      expect(p?.listaComentarios[0]).toMatchObject({ nome: "Quem fez o pedido", avatarUrl: null, doAutor: true });
      naoRevela(p, autor, [foto.id]);
    }
    expect((await listarPedidosAdmin(admin)).find((p) => p.id === id)?.autorNome).toBe("Zuleica Segredo");
    await falha(listarPedidosAdmin(lider), "sem_permissao");
  });
  it("sem login, pedido assinado mostra só o primeiro nome", async () => {
    const { id } = await criarPedido(membro, { texto: "Orem pela minha prova", privado: false });
    expect((await obterPedido(null, id))?.nome).toBe("Mauro");
    expect((await obterPedido(lider, id))?.nome).toBe("Mauro Membro");
    await arquivarPedido(admin, { id, arquivado: true });
    expect(await obterPedido(null, id)).toBeNull();
    expect((await listarPedidos(null)).some((p) => p.id === id)).toBe(false);
  });
  it("orar conta uma vez por pessoa e visitante precisa entrar", async () => {
    const { id } = await criarPedido(membro, { texto: "Orem pelo meu trabalho", privado: false });
    await falha(orarPor(null, { id }), "nao_autenticado");
    expect((await orarPor(lider, { id })).oracoes).toBe(1);
    expect((await orarPor(lider, { id })).oracoes).toBe(1);
    expect((await obterPedido(lider, id))?.euOrei).toBe(true);
    await marcarRespondido(membro, { id, resposta: "Deu certo!" });
    expect((await listarNotificacoes(lider)).some((n) => n.titulo === "Deus respondeu uma oração")).toBe(true);
    expect((await listarPedidos(null, { filtro: "respondidos" })).map((p) => p.id)).toContain(id);
  });
});

describe("testemunhos", () => {
  it("só aparece depois de aprovado, e só admin modera", async () => {
    const { id } = await enviarTestemunho(membro, { titulo: "Um novo tempo", categoria: "novo_comeco", historia });
    expect((await listarTestemunhos(membro)).total).toBe(0);
    expect(await obterTestemunho(null, id)).toBeNull();
    expect(await obterTestemunho(lider, id)).toBeNull();
    expect((await obterTestemunho(membro, id))?.status).toBe("pendente");
    await falha(alternarGloria(lider, { id }), "nao_encontrado");
    for (const quem of [membro, lider]) {
      await falha(moderarTestemunho(quem, { id, decisao: "aprovado" }), "sem_permissao");
      await falha(listarTestemunhosAdmin(quem), "sem_permissao");
    }
    await moderarTestemunho(admin, { id, decisao: "aprovado" });
    await falha(moderarTestemunho(admin, { id, decisao: "aprovado" }), "conflito");
    expect((await listarTestemunhos(null, { categoria: "novo_comeco", busca: "NÓVO témpo" })).itens[0]?.nome).toBe("Mauro Membro");
    expect((await listarTestemunhos(null, { categoria: "cura" })).total).toBe(0);
    expect((await listarNotificacoes(membro)).some((n) => n.link === `/testemunhos/${id}`)).toBe(true);
    expect(await alternarGloria(lider, { id })).toEqual({ glorias: 1, jaGlorifiquei: true });
    expect(await alternarGloria(lider, { id })).toEqual({ glorias: 0, jaGlorifiquei: false });
    await destacarTestemunho(admin, { id, destaque: true });
    expect((await testemunhoEmDestaque(null))?.id).toBe(id);
    await moderarTestemunho(admin, { id, decisao: "recusado", motivo: "Vamos conversar" });
    expect((await listarTestemunhos(null)).total).toBe(0);
    expect((await meusTestemunhos(membro))[0]?.motivoRecusa).toBe("Vamos conversar");
    await falha(excluirTestemunho(lider, { id }), "nao_encontrado");
    await excluirTestemunho(membro, { id });
  });

  it("anônimo: nem nome, nem ids, nem avatar, nem a ligação com o pedido saem no público", async () => {
    const pedido = await criarPedido(autor, { texto: "Peço oração pela minha saúde", privado: false });
    await marcarRespondido(autor, { id: pedido.id, resposta: "Recebi alta." });
    expect((await rascunhoDoPedido(autor, pedido.id))?.historia).toContain("Recebi alta.");
    expect(await rascunhoDoPedido(membro, pedido.id)).toBeNull();
    await falha(enviarTestemunho(membro, { titulo: "Não é meu", categoria: "cura", historia, pedidoId: pedido.id }), "nao_encontrado");
    const foto = await salvarFoto(autor, await imagem(), "testemunho");
    const { id } = await enviarTestemunho(autor, { titulo: "Voltei a respirar", categoria: "resposta_oracao", historia, anonimo: true, fotoId: foto.id, pedidoId: pedido.id });
    await falha(enviarTestemunho(autor, { titulo: "De novo", categoria: "cura", historia, pedidoId: pedido.id }), "conflito");
    await moderarTestemunho(admin, { id, decisao: "aprovado" });
    for (const quem of [null, membro, lider]) {
      const t = await obterTestemunho(quem, id);
      expect(t).toMatchObject({ nome: "Alguém da família", meu: false, anonimo: true });
      naoRevela(t, autor, [pedido.id, autor.fotoId!]);
      naoRevela(await listarTestemunhos(quem), autor, [pedido.id, autor.fotoId!]);
      // O pedido assinado não aponta para o testemunho anônimo.
      const p = await obterPedido(quem, pedido.id);
      expect(p?.testemunhoId).toBeNull();
      expect(JSON.stringify(p)).not.toContain(id);
    }
    expect((await listarTestemunhos(null, { busca: "Zuleica" })).total).toBe(0);
    expect((await obterPedido(autor, pedido.id))?.testemunhoId).toBe(id);
    expect((await listarTestemunhosAdmin(admin)).find((t) => t.id === id)).toMatchObject({ autorNome: "Zuleica Segredo", vindoDePedido: true });
  });
});

describe("fotos", () => {
  it("respeitam a moderação e perdem os metadados", async () => {
    const foto = await salvarFoto(autor, await imagem(), "testemunho");
    const { id } = await enviarTestemunho(autor, { titulo: "Com foto", categoria: "cura", historia, fotoId: foto.id });
    for (const quem of [null, membro, lider]) await falha(lerFoto(quem, foto.id), "nao_encontrado");
    for (const quem of [autor, admin]) expect((await lerFoto(quem, foto.id)).publica).toBe(false);
    await moderarTestemunho(admin, { id, decisao: "aprovado" });
    const f = await lerFoto(null, foto.id);
    expect(f).toMatchObject({ publica: true, mime: "image/webp" });
    const meta = await sharp(f.bytes).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.exif).toBeUndefined();
    await moderarTestemunho(admin, { id, decisao: "recusado" });
    await falha(lerFoto(null, foto.id), "nao_encontrado");
    await excluirTestemunho(autor, { id });
    expect(await q("select 1 from fotos where id = $1", [foto.id])).toHaveLength(0);
  });
  it("avatar só para quem entrou; foto alheia não pode ser usada", async () => {
    await falha(lerFoto(null, autor.fotoId!), "nao_encontrado");
    expect((await lerFoto(membro, autor.fotoId!)).publica).toBe(false);
    const foto = await salvarFoto(autor, await imagem(), "testemunho");
    await falha(enviarTestemunho(membro, { titulo: "Foto alheia", categoria: "cura", historia, fotoId: foto.id }), "invalido");
    await falha(enviarTestemunho(autor, { titulo: "Meu avatar", categoria: "cura", historia, fotoId: autor.fotoId }), "invalido");
  });
  it("recusa o que não é imagem, SVG, e upload de aviso por não admin", async () => {
    await falha(salvarFoto(membro, Buffer.from("<html>oi</html>"), "testemunho"), "invalido");
    await falha(salvarFoto(membro, Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'), "testemunho"), "invalido");
    await falha(salvarFoto(null, await imagem(), "avatar"), "nao_autenticado");
    await falha(salvarFoto(lider, await imagem(), "aviso"), "sem_permissao");
  });
});
