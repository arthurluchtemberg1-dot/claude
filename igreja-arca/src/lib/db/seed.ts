import "server-only";
import { hashSenha } from "@/server/auth";
import { dataSP, diaSemanaDaData, instanteDe, proximaOcorrencia, somarDias } from "@/lib/tempo";
import type { Banco, Executor } from "./index";
import { AVISOS_EXEMPLO, CANDIDATURAS_EXEMPLO, COMENTARIOS_EXEMPLO, CULTOS, MINISTERIOS, PEDIDOS_EXEMPLO, PESSOAS_EXEMPLO, SOLICITACOES_EXEMPLO, TAREFAS_EXEMPLO, TESTEMUNHOS_EXEMPLO } from "./conteudo";

export const CONTAS_DEMO = {
  admin: { id: "demo-admin", nome: "Admin de Demonstração", email: "admin@igrejaarca.exemplo", senha: "ArcaAdmin2026", papel: "admin" },
  membro: { id: "demo-membro", nome: "Membro de Demonstração", email: "membro@igrejaarca.exemplo", senha: "ArcaMembro2026", papel: "membro" },
} as const;

/** Reserva a vez deste seed. Devolve false se ele já rodou (mesmo que o conteúdo tenha sido removido depois). */
async function primeiraVez(e: Executor, nome: string): Promise<boolean> {
  return (await e.q("insert into migracoes (nome) values ($1) on conflict do nothing returning nome", [nome])).length > 0;
}

/** O que toda instalação precisa: os quatro cultos e os oito ministérios. */
export async function semearBase(banco: Banco): Promise<boolean> {
  if ((await banco.q("select 1 from migracoes where nome = 'seed-base-v1'")).length) return false;
  return banco.tx(async (e) => {
    if (!(await primeiraVez(e, "seed-base-v1"))) return false;
    for (const [i, c] of CULTOS.entries()) {
      await e.q(
        `insert into cultos (id, nome, dia_semana, hora, duracao_min, resumo, descricao, para_quem, foto_chave, ordem)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) on conflict (id) do nothing`,
        [c.id, c.nome, c.diaSemana, c.hora, c.duracaoMin, c.resumo, c.descricao, c.paraQuem, c.fotoChave, i + 1],
      );
    }
    for (const [i, m] of MINISTERIOS.entries()) {
      await e.q(
        `insert into ministerios (id, nome, resumo, o_que_faz, quando_serve, perfil, vagas_texto, foto_chave, icone, na_escala, ordem)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) on conflict (id) do nothing`,
        [m.id, m.nome, m.resumo, m.oQueFaz, m.quandoServe, m.perfil, m.vagasTexto, m.fotoChave, m.icone, m.naEscala, i + 1],
      );
    }
    return true;
  });
}

/** Contas demo e conteúdo fictício, sempre com `exemplo = true`. Roda uma vez só por banco. */
export async function semearDemo(banco: Banco, agora: Date = new Date()): Promise<boolean> {
  if ((await banco.q("select 1 from migracoes where nome = 'seed-demo-v1'")).length) return false;
  const hashes = { admin: await hashSenha(CONTAS_DEMO.admin.senha), membro: await hashSenha(CONTAS_DEMO.membro.senha) };
  const hoje = dataSP(agora);
  const atras = (dias: number, horas = 0) => new Date(agora.getTime() - dias * 86_400_000 - horas * 3_600_000);
  /** O próximo <dia da semana> que esteja a pelo menos `minimo` dias de hoje. */
  const proximoDia = (diaSemana: number, minimo: number) => {
    let d = somarDias(hoje, minimo);
    while (diaSemanaDaData(d) !== diaSemana) d = somarDias(d, 1);
    return d;
  };

  return banco.tx(async (e) => {
    if (!(await primeiraVez(e, "seed-demo-v1"))) return false;

    for (const [chave, c] of Object.entries(CONTAS_DEMO)) {
      await e.q(
        `insert into usuarios (id, nome, email, senha_hash, papel, ja_membro, ja_batizado, como_conheceu, consentimento_em, criado_em)
         values ($1,$2,$3,$4,$5,true,$6,'Já frequento a Arca',$7,$8) on conflict (email) do nothing`,
        [c.id, c.nome, c.email, hashes[chave as keyof typeof hashes], c.papel, c.papel === "admin", agora, atras(20)],
      );
    }
    // Pessoas fictícias não têm senha válida: ninguém entra com elas.
    for (const [i, p] of PESSOAS_EXEMPLO.entries()) {
      await e.q(
        `insert into usuarios (id, nome, email, senha_hash, papel, ja_membro, ja_batizado, consentimento_em, exemplo, criado_em)
         values ($1,$2,$3,'sem-acesso',$4,$5,$6,$7,true,$8) on conflict do nothing`,
        [p.id, p.nome, `${p.id}@pessoas.exemplo`, p.papel, p.papel !== "visitante", p.batizado, atras(p.diasAtras), atras(p.diasAtras, i)],
      );
      for (const m of p.ministerios) await e.q("insert into ministerio_membros (ministerio_id, usuario_id) values ($1,$2) on conflict do nothing", [m, p.id]);
    }

    for (const [i, a] of AVISOS_EXEMPLO.entries()) {
      const data = a.evento ? proximoDia(a.evento.diaSemana, a.evento.minimoDias) : null;
      await e.q(
        `insert into avisos (id, titulo, texto, categoria, evento_em, evento_fim_em, imagem_chave, fixado, permite_interesse, autor_id, exemplo, criado_em, atualizado_em)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,null,true,$10,$10)`,
        [
          a.id,
          a.titulo,
          a.texto,
          a.categoria,
          data && a.evento ? instanteDe(data, a.evento.hora) : null,
          data && a.evento ? instanteDe(data, a.evento.fim) : null,
          a.imagemChave,
          a.fixado ?? false,
          !!a.evento,
          atras(i, 3),
        ],
      );
    }

    for (const [i, t] of TESTEMUNHOS_EXEMPLO.entries()) {
      const quando = atras(2 + i * 4, i * 2);
      const aprovado = !t.pendente;
      await e.q(
        `insert into testemunhos (id, autor_id, nome_exibicao, titulo, historia, categoria, versiculo, versiculo_ref, anonimo, status, destaque, publicado_em, exemplo, criado_em, atualizado_em)
         values ($1,null,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true,$12,$12)`,
        [t.id, t.nome, t.titulo, t.historia, t.categoria, t.versiculo, t.versiculoRef, t.anonimo ?? false, aprovado ? "aprovado" : "pendente", t.destaque ?? false, aprovado ? quando : null, quando],
      );
    }

    for (const p of PEDIDOS_EXEMPLO) {
      const autor = p.autor === "membro" ? CONTAS_DEMO.membro : PESSOAS_EXEMPLO.find((x) => x.id === p.autor);
      await e.q(
        `insert into pedidos_oracao (id, autor_id, nome_exibicao, texto, privado, anonimo, urgente, status, resposta_texto, respondido_em, exemplo, criado_em, atualizado_em)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,$11,$11)`,
        [p.id, autor?.id ?? null, p.anonimo ? "" : (autor?.nome ?? ""), p.texto, p.privado ?? false, p.anonimo ?? false, p.urgente ?? false, p.resposta ? "respondido" : "ativo", p.resposta ?? "", p.resposta ? atras(1) : null, atras(p.diasAtras, 2)],
      );
      for (const quem of p.oraram) await e.q("insert into oracoes (pedido_id, usuario_id) values ($1,$2) on conflict do nothing", [p.id, quem]);
    }
    for (const c of COMENTARIOS_EXEMPLO) {
      await e.q("insert into comentarios_oracao (id, pedido_id, autor_id, texto, status, exemplo, criado_em) values ($1,$2,$3,$4,$5,true,$6)", [c.id, c.pedido, c.autor, c.texto, c.pendente ? "pendente" : "aprovado", atras(0, c.horasAtras)]);
    }

    // Presenças e escalas nos próximos cultos, para o painel e as escalas não nascerem vazios.
    const ocorrencias = new Map(CULTOS.map((c) => [c.id, proximaOcorrencia(c, agora)]));
    for (const p of PESSOAS_EXEMPLO) {
      for (const pr of p.presencas) {
        const o = ocorrencias.get(pr.culto);
        if (!o) continue;
        await e.q("insert into presencas (id, usuario_id, culto_id, data, inicio_em, acompanhantes, criancas) values ($1,$2,$3,$4,$5,$6,$7)", [`ex-${p.id}-${pr.culto}`, p.id, pr.culto, o.data, o.inicio, pr.acompanhantes, pr.criancas]);
      }
      for (const m of p.ministerios) {
        const o = ocorrencias.get("domingo-noite");
        if (!o) continue;
        await e.q(
          "insert into escalas (id, culto_id, data, inicio_em, ministerio_id, usuario_id, status) values ($1,'domingo-noite',$2,$3,$4,$5,$6)",
          [`ex-escala-${p.id}-${m}`, o.data, o.inicio, m, p.id, p.id.endsWith("2") ? "pendente" : "confirmada"],
        );
      }
    }
    // A conta demo de membro já veio a um culto e confirmou o próximo domingo.
    const manha = ocorrencias.get("domingo-manha");
    if (manha) {
      const passada = somarDias(manha.data, -7);
      const hora = CULTOS.find((c) => c.id === "domingo-manha")?.hora ?? "10:00";
      await e.q("insert into presencas (id, usuario_id, culto_id, data, inicio_em, acompanhantes, criancas) values ('demo-presenca-1',$1,'domingo-manha',$2,$3,2,1)", [CONTAS_DEMO.membro.id, manha.data, manha.inicio]);
      await e.q("insert into presencas (id, usuario_id, culto_id, data, inicio_em) values ('demo-presenca-0',$1,'domingo-manha',$2,$3)", [CONTAS_DEMO.membro.id, passada, instanteDe(passada, hora)]);
    }

    for (const c of CANDIDATURAS_EXEMPLO) {
      await e.q("insert into candidaturas (id, usuario_id, ministerio_id, disponibilidade, motivo, experiencia, telefone, status, criado_em, atualizado_em) values ($1,$2,$3,$4::jsonb,$5,$6,'',$7,$8,$8)", [
        c.id,
        c.pessoa,
        c.ministerio,
        JSON.stringify(c.disponibilidade),
        c.motivo,
        c.experiencia,
        c.status,
        atras(c.diasAtras),
      ]);
    }
    for (const s of SOLICITACOES_EXEMPLO) {
      await e.q("insert into solicitacoes_pastorais (id, usuario_id, tipo, mensagem, melhor_horario, status, criado_em, atualizado_em) values ($1,$2,$3,$4,$5,$6,$7,$7)", [s.id, s.pessoa, s.tipo, s.mensagem, s.melhorHorario, s.status, atras(s.diasAtras)]);
    }
    for (const t of TAREFAS_EXEMPLO) {
      await e.q("insert into tarefas (id, titulo, detalhe, ministerio_id, prazo, exemplo) values ($1,$2,$3,$4,$5,true)", [t.id, t.titulo, t.detalhe, t.ministerio, proximoDia(6, 1)]);
    }
    await e.q("insert into notificacoes (id, usuario_id, tipo, titulo, texto, link, chave) values ('demo-boas-vindas',$1,'conta','Que bom te ver aqui','Você faz parte desta casa. Dê uma olhada no seu próximo passo na família.','/perfil','boas-vindas') on conflict do nothing", [
      CONTAS_DEMO.membro.id,
    ]);
    return true;
  });
}
