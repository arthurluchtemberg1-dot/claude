# Contratos do servidor

> Seções marcadas (estável) não mudam de assinatura. Fonte da verdade: o próprio TypeScript.

## 0. Regras gerais (estável)

- **Leitura**: Server Components chamam direto as consultas de `@/server/<dominio>` passando o ator:
  `const eu = await atorAtual(); const avisos = await listarAvisos(eu, {...})`. Consultas podem lançar `ErroApp` (`@/server/erros`).
- **Escrita**: componentes client importam ações de `@/server/acoes/<dominio>` (`"use server"`). Toda ação recebe **um objeto simples**
  (não FormData; booleanos como `true/false` de verdade, números como número ou texto numérico) e devolve **sempre** `Promise<Resultado<T>>`; nunca lança por erro esperado.
- `Resultado<T>` (de `@/lib/dominio`):
  `{ ok: true; dados: T; mensagem?: string } | { ok: false; erro: string; codigo: CodigoErro; campos?: Record<string,string> }`
  - `mensagem`/`erro`: texto humano pronto para mostrar. `campos`: erro por nome de campo do formulário.
  - `codigo`: `nao_autenticado | sem_permissao | invalido | nao_encontrado | conflito | limite | interno`. Com `nao_autenticado`, leve a pessoa para `/entrar?voltar=<caminho>`.
- As ações de escrita já fazem `revalidatePath("/", "layout")`: a tela atual se atualiza sozinha, não precisa de `router.refresh()`.
- Tipos em componentes client: use `import type { ... } from "@/server/..."` (nunca import de valor; esses módulos são server-only).
- Datas-instante vêm como `Date`; datas de calendário como `'AAAA-MM-DD'`. Formatação em `@/lib/tempo`.
- Autorização é sempre refeita no servidor; esconder botão na tela é só conforto.

## 1. Sessão — `@/server/sessao` (só em Server Components / rotas) (estável)

```ts
interface Ator { id: string; nome: string; email: string; telefone: string; papel: Papel; fotoId: string | null; intercessor: boolean }
atorAtual(): Promise<Ator | null>                       // memoizado por requisição
exigirLogin(voltar?: string): Promise<Ator>             // redireciona para /entrar?voltar=...
exigirPapelNaPagina(minimo: Papel, voltar?: string): Promise<Ator> // sem login → /entrar; sem papel → "/"
```
`temPapel(papel, minimo)`, `primeiroNome`, `iniciais`, `ROTULO_PAPEL` em `@/lib/dominio`. `caminhoSeguro(voltar, padrao="/")` em `@/lib/caminho` (use antes de navegar para `?voltar=`).
Não passe o `Ator` inteiro a componentes client; passe só nome/papel/foto. Foto: `urlFoto(fotoId)` em `@/lib/caminho` → `string | null`.
Papel de quem acaba de criar conta: `visitante` (a liderança confirma como `membro`).

## 2. Conta — ações em `@/server/acoes/conta` (estável)

```ts
acaoEntrar({ email, senha }): Promise<Resultado<{ nome: string; papel: Papel }>>     // grava o cookie
acaoCadastrar({                                                                     // cria a conta e já entra
  nome, email, telefone, senha,
  nascimento?: "" | "AAAA-MM-DD", comoConheceu?: "" | (typeof COMO_CONHECEU)[number],
  jaMembro?: boolean, jaBatizado?: boolean, ministeriosInteresse?: string[],         // ids de ministério
  consentimento: true,
}): Promise<Resultado<{ nome: string; papel: Papel }>>
acaoSair(): Promise<Resultado>                                                      // apaga sessão e cookie; o client deve limpar os caches do SW e navegar para "/"
acaoPedirRedefinicao({ email }): Promise<Resultado>                                 // resposta sempre igual, exista ou não o e-mail
acaoRedefinirSenha({ token, senha }): Promise<Resultado>                            // depois, mandar para /entrar
acaoAlterarSenha({ senhaAtual, novaSenha }): Promise<Resultado>
acaoExcluirConta({ senha, confirmacao: "EXCLUIR" }): Promise<Resultado>             // LGPD, apaga tudo e sai
```
Página `/redefinir-senha`: `tokenRedefinicaoValido(token): Promise<boolean>` em `@/server/auth`.
Senha: mínimo 8, com letras e números. Mensagens de sucesso vêm em `mensagem`.
- **Limites** (`@/server/limites`): a vaga é reservada de forma atômica antes do trabalho e devolvida no acerto. Login: 8 por e-mail+IP, 60 por e-mail, 150 por IP em 15 min. Cadastro: 5 por e-mail+IP, 20 por e-mail, 150 por IP e 40 e-mails já existentes por IP em 1 h. Redefinição: 3 por e-mail+IP, 10 por e-mail (silencioso), 60 por IP em 1 h. Senha atual (`conferirSenhaAtual`): 8 por conta em 15 min. Redefinir a senha limpa os limites da conta. Código do erro: `limite`.
- **IP** (`ipDaRequisicao`): Netlify `x-nf-client-connection-ip`, Vercel `x-real-ip`, ou o cabeçalho de `ARCA_PROXY_CONFIAVEL`. Fora disso é desconhecido: sai o limite por e-mail+IP e os de IP ficam 10x maiores.
- Trocar ou redefinir a senha invalida todos os links e pedidos de senha abertos da pessoa.
- Conta `@igrejaarca.exemplo` não entra (nem com sessão aberta) em produção com `DATABASE_URL`, salvo `ARCA_PERMITIR_CONTAS_DEMO=1`.
- `validar` recusa caractere nulo e devolve sempre mensagem em português. Telefones são arrumados ao salvar (`(011) 9...` → `(11) 9...`); para links use `linkWhatsapp`/`digitosComDdi` de `@/lib/telefone` (serve no client).

## 3. Mapa dos domínios

Campos exatos: abra a `interface` citada no arquivo. `eu` = `Ator | null`. Todas as consultas são `async`.

### Cultos e presença — `@/server/cultos` · ações `@/server/acoes/cultos`
- `listarCultosComProxima(eu): CultoComProxima[]` (já do mais próximo ao mais distante; traz `proxima: Ocorrencia` e `minhaPresenca`) · `proximoCulto(eu): CultoComProxima | null` · `proximasDatasDoCulto(cultoId, quantas=4): Ocorrencia[]` · `minhasPresencas(eu): { proximas, anteriores }`
- Admin: `listarCultos({ incluirInativos: true })` · `resumoProximasPresencas(eu, porCulto=2): ResumoOcorrencia[]` · `listarPresencasDoCulto(eu, cultoId, data): ListaPresenca`
- `acaoConfirmarPresenca({ cultoId, data, acompanhantes?, criancas? }): Presenca` (também atualiza; crianças ≤ acompanhantes) · `acaoCancelarPresenca({ cultoId, data })` · `acaoAtualizarCulto({ id, nome, diaSemana, hora, duracaoMin, resumo?, descricao?, paraQuem?, ativo? })` (textos omitidos ficam vazios: envie todos)
- Ids: `homens`, `quinta`, `domingo-manha`, `domingo-noite`. Âncora esperada: `/cultos#<id>`. No client, recalcule com `proximaOcorrencia`/`tempoRestante` de `@/lib/tempo`.

### Avisos — `@/server/avisos` · `@/server/acoes/avisos`
- `listarAvisos(eu, { categoria?, busca?, semEncerrados?, incluirRascunhos?, limite? }): Aviso[]` · `obterAviso(eu, id): Aviso | null` · `proximosEventos(eu, categorias?, limite)` · `proximosEncontros(eu)` (comunhão: ceia, mulheres, homens) · `meusEventos(eu)`
- Admin: `avisoParaFormulario(eu, id): EntradaAviso | null` · `listarInteressados(eu, id)`
- `acaoSalvarAviso(EntradaAviso)`: sem `id` cria, com `id` edita. Data em `eventoData: "AAAA-MM-DD"`, `eventoHora: "HH:MM"`, `eventoFimHora?`. `imagemChave` = chave de `fotos` (fotos.ts); `fotoId` = upload com uso `aviso`. Envie todos os campos ao editar.
- `acaoFixarAviso({ id, fixado })` · `acaoExcluirAviso({ id })` (encontro futuro: avisa quem confirmou) · `acaoConfirmarInteresse({ avisoId, acompanhantes? })` · `acaoCancelarInteresse({ avisoId })`

### Testemunhos — `@/server/testemunhos` · `@/server/acoes/testemunhos`
- `listarTestemunhos(eu, { categoria?, busca?, pagina?, porPagina? }): { itens, total, pagina, temMais }` · `testemunhoEmDestaque(eu)` · `obterTestemunho(eu, id): Testemunho | null` (autor/admin veem não aprovados; confira `status`) · `meusTestemunhos(eu): MeuTestemunho[]` · `rascunhoDoPedido(eu, pedidoId): EntradaTestemunho | null` (para `/testemunhos/novo?pedido=` ou equivalente)
- Admin: `listarTestemunhosAdmin(eu, status?): TestemunhoAdmin[]` (inclui o nome de quem é anônimo; nunca reutilize no público)
- `acaoEnviarTestemunho(EntradaTestemunho)` · `acaoGloria({ id }): { glorias, jaGlorifiquei }` (liga/desliga) · `acaoExcluirTestemunho({ id })` · `acaoModerarTestemunho({ id, decisao: "aprovado"|"recusado", motivo? })` · `acaoDestacarTestemunho({ id, destaque })` · `acaoEditarTestemunho({ id, titulo, categoria, historia, versiculo, versiculoRef })`

### Oração — `@/server/oracao` · `@/server/acoes/oracao`
- `listarPedidos(eu, { filtro?: "recentes"|"urgentes"|"respondidos", limite? }): PedidoOracao[]` (só públicos) · `listarPedidosPrivados(eu, incluirRespondidos?)` (use só se `podeVerPrivados(eu)` de `@/server/auth`: líder+, ou Intercessão com papel de membro+) · `meusPedidos(eu)` · `obterPedido(eu, id): PedidoCompleto | null` (com `listaComentarios`)
- Sem login, os nomes saem só com o primeiro nome. Links das notificações: `/oracao?pedido=<id>`, `/oracao?ver=reservados`, `/oracao?filtro=urgentes`.
- Admin: `listarPedidosAdmin(eu, status?)` · `listarComentariosAdmin(eu, status="pendente")`
- `acaoCriarPedido({ texto, privado, anonimo?, urgente? })` · `acaoOrarPor({ id }): { oracoes }` (uma vez por pessoa) · `acaoComentarPedido({ pedidoId, texto }): { status }` · `acaoMarcarRespondido({ id, resposta? })` · `acaoExcluirPedido({ id })` · `acaoExcluirComentario({ id })` · `acaoArquivarPedido({ id, arquivado })` · `acaoModerarComentario({ id, decisao })`

### Servir — `@/server/servir` · `@/server/acoes/servir`
- `listarMinisterios({ incluirInativos? })` · `obterMinisterio(id)` · `minhasCandidaturas(eu)` · `minhasEscalas(eu)` · `listarEscalas(eu, porCulto=2): EscalaDoCulto[]` (nomes só de membro em diante; senão só `total`)
- Líder+: `listarEquipe(eu, ministerioId)`. Admin: `listarCandidaturas(eu, { status?, ministerioId? })`
- Ids: `acolhimento`, `louvor`, `midia`, `kids`, `intercessao`, `eventos`, `acao-social`, `preparacao`.
- `acaoCandidatar({ ministerioId, disponibilidade: string[] /* ids de culto ou texto */, experiencia?, motivo, telefone })` · `acaoCancelarCandidatura({ id })` · `acaoResponderEscala({ id, resposta: "confirmada"|"recusada" })`
- Líder+: `acaoEscalar({ cultoId, data, ministerioId, usuarioId, funcao? })` (a pessoa precisa estar na equipe) · `acaoRemoverDaEscala({ id })`
- Admin: `acaoSalvarMinisterio(EntradaMinisterio)` · `acaoAtualizarCandidatura({ id, status, recado? })` (aprovar já coloca na equipe) · `acaoAdicionarNaEquipe({ ministerioId, usuarioId, funcao? })` · `acaoRemoverDaEquipe({ ministerioId, usuarioId })`

### Pastoral e trilha — `@/server/pastoral` · `@/server/acoes/pastoral`
- `minhasSolicitacoes(eu)` · `minhaTrilha(eu): PassoDaTrilha[]` · Admin: `listarSolicitacoes(eu, { tipo?, status? }): SolicitacaoAdmin[]`
- `acaoEnviarSolicitacao({ tipo: "batismo"|"membresia"|"decisao"|"conversa", mensagem?, telefone, melhorHorario?, dados? })`; `dados` = respostas extras com rótulo legível, ex. `{ "Já participou de um culto?": true }` (até 10)
- `acaoAtualizarSolicitacao({ id, status?, anotacao? })` (o que for omitido não muda) · `acaoMarcarPasso({ passo, concluido })`

### Organização — `@/server/organizacao` · `@/server/acoes/organizacao`
- `calendarioDoMes(ano, mes): MesCalendario` (público; ano/mês inválidos caem no mês atual)
- Líder+: `listarTarefas(eu): { abertas, concluidas }` · `possiveisResponsaveis(eu)` · `prazoSugerido()`; qualquer um: `minhasTarefas(eu)`
- `acaoSalvarTarefa(EntradaTarefa)` · `acaoConcluirTarefa({ id, concluida })` · `acaoExcluirTarefa({ id })`

### Perfil — `@/server/perfil` · `@/server/acoes/perfil`
- `meuPerfil(eu): MeuPerfil` (tudo da página em uma chamada: dados, jornada, proximoPasso, trilha, presencas, eventos, pedidos, testemunhos, candidaturas, escalas, solicitacoes, tarefas) · `meusDados(eu)` · `meuProximoPasso(eu): ProximoPasso`
- `acaoAtualizarPerfil({ nome, telefone, nascimento?, comoConheceu?, jaBatizado?, ministeriosInteresse?, fotoId? })` (`fotoId`: omitido mantém, `null` remove). O e-mail não é editável.

### Notificações — `@/server/notificacoes` · `@/server/acoes/notificacoes`
- `listarNotificacoes(eu): Notificacao[]` · `contarNaoLidas(eu): number` · `acaoMarcarLida({ id })` · `acaoMarcarTodasLidas()` · `acaoExcluirNotificacao({ id })`
- No servidor, `notificar`/`notificarPapel`: se o texto cita o **nome de alguém**, passe `sobreUsuarioId`; se cita o **título de um testemunho**, passe `testemunhoId`. A notificação some junto com a conta ou o testemunho (cascade).

### Configurações — `@/server/config`
- `obterConfig(): Configuracoes` (pública; `whatsapp` em dígitos com DDI, com `+` só se for de fora do Brasil) · `TEXTO_ENDERECO_PENDENTE` · `urlComoChegar(cfg)` / `urlWhatsapp(cfg, mensagem?)` → `string | null`

### Admin — `@/server/admin`, `@/server/auth` · `@/server/acoes/admin`
- `numerosDaCasa(eu): NumerosDaCasa` · `contarExemplos(eu)` · `listarUsuarios(eu, { busca?, papel?, pagina?, porPagina? /* até 200 */, todos? })` · `listarPedidosRedefinicao(eu)` (de `@/server/auth`)
- `acaoAlterarPapel({ usuarioId, papel })` · `acaoAlterarAtivo({ usuarioId, ativo })` · `acaoExcluirUsuario({ usuarioId })` · `acaoRemoverExemplos({ incluirContasDemo? })` · `acaoAtualizarConfig(Partial<Configuracoes>)`
- `acaoGerarLinkRedefinicao({ pedidoId })` / `acaoAbrirRedefinicaoPara({ usuarioId })` → `{ link, expiraEm, nome, telefone }` (mostrado uma vez só)

## 4. Rotas HTTP

| Rota | Quem | O quê |
|---|---|---|
| `POST /api/fotos` | logado (`aviso`: admin) | multipart `arquivo` + `uso` (`avatar`/`testemunho`/`aviso`), até 4 MB, JPG/PNG/WebP. Resposta: `Resultado<{ id, url }>`. Reduza no cliente antes. |
| `GET /api/fotos/[id]` | conforme moderação | 404 quando não pode ver |
| `GET /api/calendario/culto/[id]?data=AAAA-MM-DD` | todos | .ics (sem `data`: próximo) |
| `GET /api/calendario/aviso/[id]` | todos | .ics do evento |
| `GET /api/admin/exportar/presencas?culto=&data=` | admin | CSV |
| `GET /api/admin/exportar/membros` · `/voluntarios` · `/solicitacoes?tipo=` · `/evento?id=` | admin | CSV, sem corte de linhas |
| `GET /api/meus-dados` | logado | JSON com os próprios dados (LGPD) |
| `GET /api/notificacoes` | todos | `{ naoLidas }` |
| `GET /api/saude` | todos | `{ ok }` |

Service worker: nunca guarde nada de `/api/`. Links de download em `<a href download>`, não em `<Link>`.

## 5. Links usados nas notificações (as páginas precisam existir)
`/perfil`, `/perfil#tarefas`, `/cultos`, `/servir#escala`, `/servir#minhas-inscricoes`, `/batismo#conversa`, `/batismo#batizar`, `/organizacao#escalas`, `/avisos/[id]`, `/testemunhos/[id]`, `/oracao?...`, `/admin/usuarios`, `/admin/usuarios?aba=senhas`, `/admin/testemunhos`, `/admin/oracao`, `/admin/voluntarios`, `/admin/solicitacoes?tipo=...`

## 6. Conteúdo de exemplo
`exemplo: true` em avisos, testemunhos, pedidos, comentários e pessoas: mostre uma etiqueta discreta ("Exemplo"). Aviso e tarefa editados deixam de ser exemplo; testemunho editado continua sendo. Contas demo: `UsuarioAdmin.contaDemo`.

## 7. Comandos do banco e testes
- `npm run db:migrate` · `db:seed` (cultos e ministérios) · `db:seed:demo` · `db:reset` (Postgres exige `-- --confirmo`) · `admin:criar -- --nome "..." --email ... [--desativar-demo]` (senha em `ADMIN_SENHA` ou digitada).
- Com o banco embutido, pare o `npm run dev` antes de rodar esses comandos: o PGlite aceita um processo por vez.
- Conteúdo de exemplo nasce sozinho só no PGlite. Em PostgreSQL, apenas com `db:seed:demo` (`db:reset` não o recria).
- Esquema `003`: RLS ligado em todas as tabelas, sem políticas e sem FORCE, e `revoke all` de `anon`/`authenticated`. O app conecta como dono das tabelas. Tabela nova entra na lista do fim de `db/schema.sql`.
- Uma inscrição aberta por pessoa e ministério, um pedido pastoral aberto por pessoa e tipo (índices únicos parciais). `repetida = true` marca duplicatas anteriores à `003`, preservadas; a liderança conclui cada uma normalmente.
- `npm test` usa PGlite em memória. Contra Postgres: `ARCA_TESTE_URL=postgres://.../arca_teste npm test` (o banco é apagado; só aceita o nome `arca_teste`).
