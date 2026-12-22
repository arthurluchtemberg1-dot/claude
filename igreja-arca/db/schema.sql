-- Igreja Arca — esquema do banco (PostgreSQL 14+ / PGlite).
-- Idempotente: pode ser executado quantas vezes for preciso (npm run db:migrate).
-- Convenções: ids em texto (UUID gerado na aplicação), instantes em timestamptz,
-- datas de calendário em texto 'AAAA-MM-DD' (sempre no fuso America/Sao_Paulo).

create table if not exists usuarios (
  id text primary key,
  nome text not null,
  email text not null unique,
  telefone text not null default '',
  senha_hash text not null,
  papel text not null default 'visitante'
    check (papel in ('visitante','membro','voluntario','lider','admin')),
  nascimento text,
  como_conheceu text not null default '',
  ja_membro boolean not null default false,
  ja_batizado boolean not null default false,
  ministerios_interesse jsonb not null default '[]'::jsonb,
  foto_id text,
  consentimento_em timestamptz,
  ativo boolean not null default true,
  exemplo boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists sessoes (
  id text primary key,
  usuario_id text not null references usuarios(id) on delete cascade,
  token_hash text not null unique,
  user_agent text not null default '',
  criado_em timestamptz not null default now(),
  expira_em timestamptz not null
);
create index if not exists sessoes_usuario_idx on sessoes(usuario_id);

create table if not exists tentativas_login (
  id text primary key,
  chave text not null,
  criado_em timestamptz not null default now()
);
create index if not exists tentativas_login_chave_idx on tentativas_login(chave, criado_em);

-- Pedido de redefinição de senha. O token só existe como hash; o link é mostrado
-- uma única vez (por e-mail ou, sem e-mail configurado, à liderança no painel).
create table if not exists redefinicoes_senha (
  id text primary key,
  usuario_id text not null references usuarios(id) on delete cascade,
  token_hash text unique,
  status text not null default 'pendente'
    check (status in ('pendente','link_gerado','usado','expirado')),
  canal text not null default 'painel' check (canal in ('painel','email')),
  expira_em timestamptz,
  usado_em timestamptz,
  criado_em timestamptz not null default now()
);
create index if not exists redefinicoes_usuario_idx on redefinicoes_senha(usuario_id);

create table if not exists fotos (
  id text primary key,
  dono_id text references usuarios(id) on delete set null,
  uso text not null check (uso in ('avatar','testemunho','aviso')),
  mime text not null,
  largura integer not null default 0,
  altura integer not null default 0,
  tamanho integer not null,
  bytes bytea not null,
  criado_em timestamptz not null default now()
);

create table if not exists cultos (
  id text primary key,
  nome text not null,
  dia_semana integer not null check (dia_semana between 0 and 6), -- 0 = domingo
  hora text not null check (hora ~ '^[0-2][0-9]:[0-5][0-9]$'),
  duracao_min integer not null default 105,
  resumo text not null default '',
  descricao text not null default '',
  para_quem text not null default '',
  foto_chave text not null default '',
  ordem integer not null default 0,
  ativo boolean not null default true,
  atualizado_em timestamptz not null default now()
);

-- Presença é por ocorrência: culto + data.
create table if not exists presencas (
  id text primary key,
  usuario_id text not null references usuarios(id) on delete cascade,
  culto_id text not null references cultos(id) on delete cascade,
  data text not null,
  inicio_em timestamptz not null,
  acompanhantes integer not null default 0 check (acompanhantes between 0 and 20),
  criancas integer not null default 0 check (criancas between 0 and 20),
  status text not null default 'confirmada' check (status in ('confirmada','cancelada')),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (usuario_id, culto_id, data)
);
create index if not exists presencas_ocorrencia_idx on presencas(culto_id, data);

create table if not exists avisos (
  id text primary key,
  titulo text not null,
  texto text not null,
  categoria text not null check (categoria in
    ('aviso','evento','santa_ceia','batismo','mulheres','homens','acao_social','jovens')),
  evento_em timestamptz,
  evento_fim_em timestamptz,
  local text not null default '',
  imagem_chave text not null default '',
  foto_id text references fotos(id) on delete set null,
  fixado boolean not null default false,
  permite_interesse boolean not null default false,
  publicado boolean not null default true,
  autor_id text references usuarios(id) on delete set null,
  exemplo boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists avisos_lista_idx on avisos(publicado, fixado, criado_em);

create table if not exists aviso_interesses (
  aviso_id text not null references avisos(id) on delete cascade,
  usuario_id text not null references usuarios(id) on delete cascade,
  acompanhantes integer not null default 0 check (acompanhantes between 0 and 20),
  criado_em timestamptz not null default now(),
  primary key (aviso_id, usuario_id)
);

create table if not exists pedidos_oracao (
  id text primary key,
  autor_id text references usuarios(id) on delete cascade,
  nome_exibicao text not null default '',
  texto text not null,
  privado boolean not null default false,
  anonimo boolean not null default false,
  urgente boolean not null default false,
  status text not null default 'ativo' check (status in ('ativo','respondido','arquivado')),
  resposta_texto text not null default '',
  respondido_em timestamptz,
  testemunho_id text,
  exemplo boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists pedidos_lista_idx on pedidos_oracao(privado, status, criado_em);

create table if not exists oracoes (
  pedido_id text not null references pedidos_oracao(id) on delete cascade,
  usuario_id text not null references usuarios(id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (pedido_id, usuario_id)
);

create table if not exists comentarios_oracao (
  id text primary key,
  pedido_id text not null references pedidos_oracao(id) on delete cascade,
  autor_id text not null references usuarios(id) on delete cascade,
  texto text not null,
  status text not null default 'pendente' check (status in ('pendente','aprovado','recusado')),
  moderado_por text references usuarios(id) on delete set null,
  moderado_em timestamptz,
  exemplo boolean not null default false,
  criado_em timestamptz not null default now()
);
create index if not exists comentarios_pedido_idx on comentarios_oracao(pedido_id, status);

create table if not exists testemunhos (
  id text primary key,
  autor_id text references usuarios(id) on delete cascade,
  nome_exibicao text not null default '',
  titulo text not null,
  historia text not null,
  categoria text not null check (categoria in
    ('novo_comeco','cura','familia_restaurada','provisao','libertacao','batismo','resposta_oracao')),
  versiculo text not null default '',
  versiculo_ref text not null default '',
  anonimo boolean not null default false,
  foto_id text references fotos(id) on delete set null,
  status text not null default 'pendente' check (status in ('pendente','aprovado','recusado')),
  motivo_recusa text not null default '',
  destaque boolean not null default false,
  pedido_id text references pedidos_oracao(id) on delete set null,
  moderado_por text references usuarios(id) on delete set null,
  moderado_em timestamptz,
  publicado_em timestamptz,
  exemplo boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists testemunhos_lista_idx on testemunhos(status, publicado_em);

create table if not exists testemunho_glorias (
  testemunho_id text not null references testemunhos(id) on delete cascade,
  usuario_id text not null references usuarios(id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (testemunho_id, usuario_id)
);

create table if not exists ministerios (
  id text primary key,
  nome text not null,
  resumo text not null default '',
  o_que_faz text not null default '',
  quando_serve text not null default '',
  perfil text not null default '',
  vagas_abertas boolean not null default true,
  vagas_texto text not null default '',
  lider_nome text not null default 'Liderança do ministério',
  lider_id text references usuarios(id) on delete set null,
  foto_chave text not null default '',
  icone text not null default '',
  na_escala boolean not null default true,
  ordem integer not null default 0,
  ativo boolean not null default true,
  atualizado_em timestamptz not null default now()
);

create table if not exists ministerio_membros (
  ministerio_id text not null references ministerios(id) on delete cascade,
  usuario_id text not null references usuarios(id) on delete cascade,
  funcao text not null default 'voluntario' check (funcao in ('voluntario','lider')),
  desde timestamptz not null default now(),
  primary key (ministerio_id, usuario_id)
);

create table if not exists candidaturas (
  id text primary key,
  usuario_id text not null references usuarios(id) on delete cascade,
  ministerio_id text not null references ministerios(id) on delete cascade,
  disponibilidade jsonb not null default '[]'::jsonb,
  experiencia text not null default '',
  motivo text not null,
  telefone text not null,
  status text not null default 'recebida'
    check (status in ('recebida','em_conversa','aprovada','nao_agora')),
  recado_lideranca text not null default '',
  atualizado_por text references usuarios(id) on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists candidaturas_usuario_idx on candidaturas(usuario_id);

create table if not exists escalas (
  id text primary key,
  culto_id text not null references cultos(id) on delete cascade,
  data text not null,
  inicio_em timestamptz not null,
  ministerio_id text not null references ministerios(id) on delete cascade,
  usuario_id text not null references usuarios(id) on delete cascade,
  funcao text not null default '',
  status text not null default 'pendente' check (status in ('pendente','confirmada','recusada')),
  criado_por text references usuarios(id) on delete set null,
  criado_em timestamptz not null default now(),
  respondido_em timestamptz,
  unique (culto_id, data, ministerio_id, usuario_id)
);
create index if not exists escalas_ocorrencia_idx on escalas(culto_id, data);
create index if not exists escalas_usuario_idx on escalas(usuario_id, inicio_em);

create table if not exists solicitacoes_pastorais (
  id text primary key,
  usuario_id text not null references usuarios(id) on delete cascade,
  tipo text not null check (tipo in ('batismo','membresia','decisao','conversa')),
  mensagem text not null default '',
  telefone text not null default '',
  melhor_horario text not null default '',
  dados jsonb not null default '{}'::jsonb,
  status text not null default 'novo' check (status in ('novo','em_conversa','concluido')),
  anotacao text not null default '',
  atualizado_por text references usuarios(id) on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists solicitacoes_tipo_idx on solicitacoes_pastorais(tipo, status);

create table if not exists trilha_passos (
  usuario_id text not null references usuarios(id) on delete cascade,
  passo text not null check (passo in
    ('primeiro_culto','conversa_pastoral','batismo','ministerio','servir')),
  origem text not null default 'pessoa' check (origem in ('pessoa','automatico','lideranca')),
  concluido_em timestamptz not null default now(),
  primary key (usuario_id, passo)
);

create table if not exists tarefas (
  id text primary key,
  titulo text not null,
  detalhe text not null default '',
  responsavel_id text references usuarios(id) on delete set null,
  responsavel_nome text not null default '',
  ministerio_id text references ministerios(id) on delete set null,
  prazo text,
  concluida_em timestamptz,
  concluida_por text references usuarios(id) on delete set null,
  criado_por text references usuarios(id) on delete set null,
  criado_em timestamptz not null default now()
);

alter table tarefas add column if not exists exemplo boolean not null default false;

create table if not exists notificacoes (
  id text primary key,
  usuario_id text not null references usuarios(id) on delete cascade,
  tipo text not null,
  titulo text not null,
  texto text not null default '',
  link text not null default '',
  chave text,
  lida_em timestamptz,
  criado_em timestamptz not null default now(),
  unique (usuario_id, chave)
);
create index if not exists notificacoes_usuario_idx on notificacoes(usuario_id, criado_em);

create table if not exists configuracoes (
  chave text primary key,
  valor jsonb not null,
  atualizado_em timestamptz not null default now()
);

create table if not exists migracoes (
  nome text primary key,
  aplicado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 003
-- ---------------------------------------------------------------------------

-- Um pedido aberto por vez. Bancos antigos podem ter repetidos (dois toques no botão): o mais antigo
-- continua valendo e os outros ficam marcados, sem apagar nem encerrar nada. A liderança vê e conclui todos.
alter table candidaturas add column if not exists repetida boolean not null default false;
update candidaturas c set repetida = true
  from (select id, row_number() over (partition by usuario_id, ministerio_id order by criado_em, id) as n
        from candidaturas where status in ('recebida','em_conversa') and not repetida) r
  where r.id = c.id and r.n > 1;
create unique index if not exists candidaturas_aberta_idx on candidaturas(usuario_id, ministerio_id)
  where status in ('recebida','em_conversa') and not repetida;

alter table solicitacoes_pastorais add column if not exists repetida boolean not null default false;
update solicitacoes_pastorais s set repetida = true
  from (select id, row_number() over (partition by usuario_id, tipo order by criado_em, id) as n
        from solicitacoes_pastorais where status <> 'concluido' and not repetida) r
  where r.id = s.id and r.n > 1;
create unique index if not exists solicitacoes_aberta_idx on solicitacoes_pastorais(usuario_id, tipo)
  where status <> 'concluido' and not repetida;

-- Notificação que cita uma pessoa ou o título de um testemunho aponta para eles: apagou um, some a outra.
alter table notificacoes add column if not exists sobre_usuario_id text references usuarios(id) on delete cascade;
alter table notificacoes add column if not exists testemunho_id text references testemunhos(id) on delete cascade;
create index if not exists notificacoes_sobre_idx on notificacoes(sobre_usuario_id) where sobre_usuario_id is not null;
create index if not exists notificacoes_testemunho_idx on notificacoes(testemunho_id) where testemunho_id is not null;

-- Notificações antigas: liga pelo texto. As que não encontram a pessoa ou o testemunho são justamente a
-- sobra de quem já foi apagado, e saem.
update notificacoes n set sobre_usuario_id = (
    select u.id from usuarios u
    where n.titulo in (u.nome || ' quer servir', u.nome || ' não vai poder servir')
       or starts_with(n.texto, u.nome || ' acabou de criar uma conta')
       or starts_with(n.texto, u.nome || ' pediu para redefinir a senha.')
       or starts_with(n.texto, u.nome || ' enviou este pedido.')
    order by u.criado_em limit 1)
  where n.sobre_usuario_id is null
    and ((n.tipo = 'servir' and n.titulo like '% quer servir' and n.link = '/admin/voluntarios')
      or (n.tipo = 'escala' and n.titulo like '% não vai poder servir')
      or (n.tipo = 'conta' and n.titulo in ('Chegou gente nova na família', 'Alguém precisa de ajuda com a senha'))
      or (n.tipo = 'pastoral' and n.link like '/admin/solicitacoes%'));
delete from notificacoes n
  where n.sobre_usuario_id is null
    and ((n.tipo = 'servir' and n.titulo like '% quer servir' and n.link = '/admin/voluntarios')
      or (n.tipo = 'escala' and n.titulo like '% não vai poder servir')
      or (n.tipo = 'conta' and n.titulo in ('Chegou gente nova na família', 'Alguém precisa de ajuda com a senha'))
      or (n.tipo = 'pastoral' and n.link like '/admin/solicitacoes%'));
update notificacoes n set testemunho_id = (
    select t.id from testemunhos t
    where n.link = '/testemunhos/' || t.id
       or (n.tipo = 'moderacao' and starts_with(n.texto, '"' || t.titulo || '" aguarda aprovação'))
       or (n.tipo = 'testemunho' and t.autor_id = n.usuario_id and starts_with(n.texto, '"' || t.titulo || '" ainda não foi publicado'))
    order by t.criado_em desc limit 1)
  where n.testemunho_id is null and (n.tipo = 'testemunho' or (n.tipo = 'moderacao' and n.link = '/admin/testemunhos'));
delete from notificacoes n
  where n.testemunho_id is null and (n.tipo = 'testemunho' or (n.tipo = 'moderacao' and n.link = '/admin/testemunhos'));

-- Acesso só pelo servidor do app. No Supabase, os papéis anon e authenticated alcançam pela Data API qualquer
-- tabela sem RLS. Aqui toda tabela liga o RLS sem nenhuma política (ninguém de fora lê nem escreve) e esses
-- papéis perdem as permissões. Sem FORCE: o dono das tabelas, que é quem o app usa, continua com acesso total.
-- TABELA NOVA ENTRA NESTA LISTA (test/migracao.test.ts confere).
do $$
declare
  t text;
  s text;
  papel text;
begin
  foreach t in array array[
    'usuarios','sessoes','tentativas_login','redefinicoes_senha','fotos','cultos','presencas','avisos','aviso_interesses',
    'pedidos_oracao','oracoes','comentarios_oracao','testemunhos','testemunho_glorias','ministerios','ministerio_membros',
    'candidaturas','escalas','solicitacoes_pastorais','trilha_passos','tarefas','notificacoes','configuracoes','migracoes'
  ] loop
    if not (select relrowsecurity from pg_class where oid = to_regclass(t)) then
      execute format('alter table %I enable row level security', t);
    end if;
    for papel in select rolname from pg_roles where rolname in ('anon','authenticated') loop
      execute format('revoke all on table %I from %I', t, papel);
      -- Hoje nenhuma tabela usa sequência; se uma passar a usar, ela também fecha.
      for s in select d.objid::regclass::text from pg_depend d join pg_class c on c.oid = d.objid and c.relkind = 'S'
               where d.refobjid = to_regclass(t) loop
        execute format('revoke all on sequence %s from %I', s, papel);
      end loop;
    end loop;
  end loop;
end $$;
