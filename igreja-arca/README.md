# App da Igreja Arca

> Arca é casa, Arca é família, um lugar para pertencer.

Este é o aplicativo da Igreja Arca. Ele abre no navegador e pode ser instalado no celular como um app comum, sem loja (é um PWA). Serve para três coisas:

- **Receber quem está chegando:** próximo culto com contagem regressiva, como é a primeira visita, como chegar.
- **Ser a casa da família durante a semana:** confirmar presença, pedir oração e orar, contar testemunhos, ler avisos, se inscrever para servir, pedir batismo ou uma conversa.
- **Ajudar a liderança a organizar:** painel com avisos, presenças, escalas, tarefas, pessoas, inscrições, moderação e listas em CSV.

**Por onde começar:** [Antes de abrir para a igreja](#antes-de-abrir-para-a-igreja) · [Rodar no computador](#rodar-no-seu-computador) · [Publicar](#publicar-na-internet) · [Trocar fotos, endereço e horários](#trocar-as-coisas-da-casa) · [Quem vê o quê](#papéis-e-quem-vê-o-quê) · [Para desenvolvedores](#para-desenvolvedores) · [O que ainda não foi testado](#o-que-ainda-não-foi-testado)

## Antes de abrir para a igreja

1. O app está publicado com um banco PostgreSQL de verdade (não o embutido).
2. Existe um administrador real, e **as contas de demonstração não existem mais**.
3. O conteúdo de exemplo foi removido.
4. Endereço, WhatsApp e e-mail de contato estão preenchidos em **Painel > Configurações**.
5. A liderança leu e ajustou os textos dos cultos e dos ministérios.
6. Quem aparece nas fotos concorda com a publicação.
7. No Supabase, a **Data API está desligada**, por cautela ([por quê](#1-crie-o-banco)).
8. Alguém testou em um iPhone e em um Android: instalar, criar conta, confirmar presença e pedir nova senha.
9. Existe um plano de cópia de segurança do banco.

## Rodar no seu computador

Você precisa do [Node.js](https://nodejs.org) versão 20 ou mais nova. Não precisa instalar banco de dados.

No terminal, dentro da pasta `igreja-arca`:

```bash
npm ci
npm run dev
```

Abra <http://localhost:3000>. A primeira abertura demora alguns segundos, porque o app cria o banco e o conteúdo de exemplo sozinho.

- Para parar: `Ctrl + C`.
- Porta ocupada? `npm run dev -- -p 3170` e abra <http://localhost:3170>.
- Para voltar ao começo, com os exemplos: pare o app e rode `npm run db:reset`. **Isso apaga tudo o que está no banco local.**

### Contas de demonstração

| Papel | E-mail | Senha |
|---|---|---|
| Administrador | `admin@igrejaarca.exemplo` | `ArcaAdmin2026` |
| Membro | `membro@igrejaarca.exemplo` | `ArcaMembro2026` |

Quem visita navega sem conta. O painel fica em `/admin` e só abre para administradores.

> **Atenção:** estas senhas estão escritas aqui, então qualquer pessoa pode conhecê-las. Nunca deixe estas contas em um app aberto à igreja. Em um banco PostgreSQL elas só são criadas pelo comando `npm run db:seed:demo` e, no app publicado, não conseguem entrar. Se já existirem, veja [como apagar](#conteúdo-de-exemplo).

## Publicar na internet

São duas partes: um **banco de dados** (Supabase ou Neon) e uma **hospedagem** (Vercel ou Netlify). As quatro têm plano gratuito; confira os limites e os termos de uso antes de escolher. Os nomes dos botões podem mudar um pouco.

**Por que não usar o banco embutido?** Ele é só para o seu computador. Grava em uma pasta e aceita um programa por vez. Na Vercel e na Netlify essa pasta é temporária: cadastros e pedidos de oração sumiriam, e cada cópia do app teria um banco diferente. Por isso, em produção sem `DATABASE_URL`, o app mostra erro em vez de perder dados em silêncio.

### 1. Crie o banco

Se der, escolha a região de São Paulo.

**Supabase**

1. Crie um projeto e guarde a senha do banco.
2. Em **Connect**, copie o endereço do **Transaction pooler** (porta 6543).
3. Troque `[YOUR-PASSWORD]` pela senha. Se ela tiver símbolos como `@`, `#` ou `/`, prefira criar uma senha só com letras e números.
4. Acrescente ao final: `?uselibpqcompat=true&sslmode=require`
5. **Desligue a Data API** nas configurações de API do projeto. O app não a usa e fala direto com o banco. As tabelas dele já nascem fechadas para ela (RLS ligado, sem nenhuma permissão), então desligar é uma segunda tranca, útil se um dia alguém criar outras tabelas ali.

**Neon**

1. Crie um projeto.
2. Em **Connect**, copie o endereço com **Connection pooling** ligado. Use como vier.

Esse endereço contém a senha do banco. Não mande por mensagem nem coloque no código.

### 2. Crie as tabelas e o administrador real

No seu computador, crie dentro de `igreja-arca` um arquivo chamado `.env.local` com esta linha:

```
DATABASE_URL="cole-aqui-o-endereço-do-banco"
```

Depois rode:

```bash
npm ci
npm run admin:criar
```

Ele pergunta nome, e-mail e senha (mínimo 8, com letras e números; ela aparece enquanto você digita). O mesmo comando cria as tabelas, os quatro cultos e os oito ministérios, sem nenhum exemplo.

> **Ao terminar, apague o `.env.local`.** Enquanto ele existir, `npm run dev` mexe no banco de verdade.

### 3a. Publique na Vercel

1. Coloque o código em um repositório no GitHub e, na Vercel, escolha **Add New > Project** e importe.
2. Se o `igreja-arca` for uma pasta dentro de um repositório maior, como hoje, defina **Root Directory** como `igreja-arca`. O resto fica no padrão (Next.js).
3. Em **Environment Variables**, cadastre as [variáveis](#variáveis) para Production.
4. Clique em **Deploy**.
5. Já sabe o endereço final? Ajuste `NEXT_PUBLIC_SITE_URL` e faça **Redeploy**: ele só passa a valer em uma publicação nova.
6. Se puder, em **Settings > Functions**, escolha a mesma região do banco.

Os ambientes de teste da Vercel (Preview) não devem usar o banco de verdade.

### 3b. Ou publique na Netlify

1. **Add new project > Import an existing project** e escolha o repositório.
2. Se for uma pasta dentro de um repositório maior, **Base directory**: `igreja-arca`. Comando de build: `npm run build`. Pasta de publicação: `.next`, dentro da base. A Netlify costuma reconhecer o Next.js sozinha.
3. Cadastre as mesmas variáveis, publique e, se mudar o endereço, publique de novo.

### 4. Confira

- `https://seu-endereco/api/saude` responde `{"ok":true}`. Se responder `{"ok":false}`, o app não alcançou o banco: revise `DATABASE_URL`.
- Entre com o administrador que você criou e abra `/admin`.
- Tente entrar com `admin@igrejaarca.exemplo`: **precisa falhar**.
- Volte à lista [Antes de abrir para a igreja](#antes-de-abrir-para-a-igreja).

### Variáveis

| Variável | Precisa? | Para quê |
|---|---|---|
| `DATABASE_URL` | **Sim** | Endereço do banco PostgreSQL. |
| `NEXT_PUBLIC_SITE_URL` | **Sim** | Endereço público, como `https://app.suaigreja.com.br`. Entra nos links de compartilhar, no e-mail e na agenda. Não copie o `localhost` do exemplo. |
| `RESEND_API_KEY` | Não | Envia por e-mail o link de nova senha ([Resend](https://resend.com)). |
| `EMAIL_REMETENTE` | Com a Resend | Remetente, como `Igreja Arca <nao-responda@seudominio.com.br>`. O domínio precisa estar verificado na Resend. |
| `ARCA_SEED_DEMO` | Não | Só vale para o banco embutido: `0` não cria as contas e os exemplos. Com `DATABASE_URL`, nenhuma variável os cria. |
| `ARCA_PERMITIR_CONTAS_DEMO` | Não | `1` deixa as contas de demonstração entrarem em um app publicado com PostgreSQL. Só para uma vitrine separada, nunca no app da igreja. |
| `ARCA_PROXY_CONFIAVEL` | Fora da Vercel e da Netlify | Nome do cabeçalho em que o **seu** proxy escreve o IP de quem acessa, como `cf-connecting-ip` ou `x-real-ip`. Veja [Limites de acesso](#limites-de-acesso). |
| `ARCA_DEMO` | Não | `1` libera o banco embutido em produção e, por padrão, carrega os exemplos. Só para mostra descartável. |
| `DATABASE_POOL_MAX` | Não | Conexões por instância. Padrão: 3 na Vercel e na Netlify, 10 em servidor próprio. |
| `ARCA_PASTA_DADOS` | Não | Pasta do banco embutido. Padrão `.data`. |

O arquivo `.env.example` traz o modelo comentado.

### Senha esquecida

Sem a Resend configurada, **nenhum e-mail sai**. O pedido aparece em **Painel > Pessoas > Ajuda com senha**, e um administrador gera o link e envia pelo WhatsApp. O link vale 1 hora e funciona uma vez.

Se o próprio administrador perder a senha, repita o [passo 2](#2-crie-as-tabelas-e-o-administrador-real) com o mesmo e-mail: a conta recebe a senha nova.

### Limites de acesso

Para ninguém ficar adivinhando senhas, o app segura as tentativas repetidas:

- **Entrar:** 8 erros em 15 minutos para o mesmo e-mail no mesmo lugar (Wi-Fi). Somando todos os lugares, 60.
- **Criar conta e pedir nova senha** também têm limite, assim como errar a senha atual ao trocá-la ou ao excluir a conta.
- Os limites do Wi-Fi inteiro são folgados, para a igreja toda usar o app na mesma rede durante o culto.

Quem ficou de fora pode esperar 15 minutos ou redefinir a senha: a senha nova libera a conta na hora.

Na Vercel e na Netlify o app reconhece sozinho de onde vem cada acesso. Em outra hospedagem, preencha `ARCA_PROXY_CONFIAVEL`. Sem ela, o app não separa os lugares e vale só o teto de 60 por e-mail.

### Atualizações e cópia de segurança

- Ao publicar uma versão nova, o app aplica sozinho as mudanças no banco. Vale fazer uma cópia antes. Quem prefere fazer antes usa `npm run db:migrate`.
- O app não faz cópia de segurança. Veja o que o seu plano do Supabase ou Neon oferece, ou use `pg_dump`. As fotos enviadas pelas pessoas também ficam no banco.

## Trocar as coisas da casa

### Pelo painel, sem mexer em código

| O quê | Onde |
|---|---|
| Endereço, ponto de referência e link do mapa | Configurações. Enquanto estiver vazio, o app mostra "Endereço da Igreja Arca — configure no painel". Ao salvar, o botão "Como chegar" passa a abrir o mapa. |
| WhatsApp, Instagram da igreja e do pastor, e-mail | Configurações |
| Texto de boas-vindas e frase da casa | Configurações |
| Dia, hora, duração e textos de cada culto; tirar um culto da agenda | Configurações |
| Nome, textos, líder, vagas e foto de cada ministério | Ministérios |
| Avisos e eventos, com foto enviada do celular | Avisos e eventos |

A próxima data e a contagem regressiva se ajustam ao novo horário, sempre no fuso de São Paulo. Se um culto muda de dia ou sai da agenda, quem confirmou as próximas datas é desmarcado e avisado dentro do app.

Horários iniciais: Culto dos Homens, terça às 5h30; Culto da Quinta, quinta às 20h; Culto da Manhã, domingo às 10h; Culto da Noite, domingo às 20h.

### Pelos arquivos

Depois de qualquer troca aqui, publique de novo.

**Fotos da casa.** Ficam em `public/img`. Cada uma tem quatro arquivos: `.jpg` e `-480.webp`, `-720.webp` e `-1080.webp`. São verticais, de 1080x1920.

- Com o script: [`scripts/recursos/LEIAME.md`](scripts/recursos/LEIAME.md) explica como gerar os quatro tamanhos de uma vez.
- À mão: substitua os quatro mantendo os nomes.
- Em `src/lib/fotos.ts`, ajuste a descrição da imagem (para quem não enxerga) e o corte: celular, computador e `topo`, usado nos cabeçalhos grandes para o rosto ficar acima do título.

Quem já tem o app recebe as fotos novas junto com a versão nova, quando toca em **Atualizar** ou fecha e abre o app.

**Vídeo da abertura.** Substitua, mantendo os nomes:

- `public/video/10-video-hero-culto-15s.mp4` (celular, 720x960). Fica no alto da tela, com o texto entrando por baixo: deixe rostos e braços na metade de cima
- `public/video/10-video-hero-culto-15s-desktop.mp4` (computador, 1280x720). É o ambiente atrás do texto, desfocado de propósito; a foto nítida do arco é a `01-hero-adoracao-bracos-abertos`
- as imagens de espera em `public/img`, `10-video-hero-poster` e `10-video-hero-poster-desktop`, cada uma em `.jpg` e `.webp`

Use vídeos curtos, sem som e leves; os atuais têm menos de 1 MB. Os comandos estão no LEIAME acima.

**Logo.** Troque os SVGs e PNGs em `public/icons` e o desenho em `src/components/marca/caminhos.ts`. O melhor é partir do arquivo vetorial original. O passo a passo também está no LEIAME.

**Outros textos.** Cada tela é um arquivo `page.tsx`. A página "Primeira vez", por exemplo, está em `src/app/(site)/(telas)/primeira-vez/page.tsx`. Os componentes de cada tela ficam em `src/components/<nome da área>`. O nome e as cores do app instalado estão em `public/manifest.json`.

> Os textos de cultos e ministérios em `src/lib/db/conteudo.ts` só servem para um banco novo. Em um app que já está funcionando, mude pelo painel.

## Conteúdo de exemplo

No computador, o app nasce com avisos, testemunhos, pedidos, pessoas e tarefas de exemplo, para ninguém começar em uma tela vazia. **Tudo isso é fictício**: nenhuma história é de uma pessoa real. Avisos, testemunhos, pedidos e pessoas de exemplo levam a etiqueta "Exemplo". Aviso ou tarefa de exemplo que você editar passa a ser da casa; testemunho corrigido continua sendo exemplo.

Se os exemplos foram parar no app da igreja:

1. Entre com o seu administrador **real**. Se ainda não existe, crie pelo [passo 2](#2-crie-as-tabelas-e-o-administrador-real).
2. Abra **Painel > Configurações > Remover conteúdo de exemplo**.
3. Marque **Apagar também as contas de demonstração** e confirme.

Cultos, ministérios, configurações e contas reais continuam. Os exemplos não voltam depois. Se você fizer isso usando a conta demo de administrador, ela mesma não será apagada.

Pelo terminal, `npm run admin:criar -- --desativar-demo` cria o administrador e **bloqueia** as contas demo, sem apagá-las.

## Papéis e quem vê o quê

Cada papel inclui o que o anterior pode fazer.

| Papel | Pode | Como a pessoa chega lá |
|---|---|---|
| Sem conta | Ler cultos, avisos, testemunhos aprovados, pedidos públicos (só com o primeiro nome), ministérios e calendário | |
| **Visitante** | Confirmar presença, pedir oração, orar e comentar, enviar testemunho, se inscrever para servir, falar com a liderança | Criou a conta |
| **Membro** | Ver os nomes na escala de quem serve | Pedido de membresia concluído, ou papel dado no painel |
| **Voluntário** | Receber tarefas da liderança | Inscrição aprovada ou inclusão na equipe |
| **Líder** | Montar escalas, criar tarefas, ver as equipes e os pedidos de oração reservados | Papel dado por um administrador |
| **Administrador** | Abrir o painel inteiro: pessoas, telefones, presenças, CSV, moderação, avisos e configurações | Papel dado por outro administrador, ou `npm run admin:criar` |

- **Pedido de oração reservado:** só veem quem pediu, líderes, administradores e a equipe do ministério de Intercessão. **Entrar nessa equipe dá acesso aos pedidos reservados**, então escolha com cuidado. Quem volta a ser visitante perde esse acesso.
- **Anônimo:** o nome não aparece nem vai para o navegador dos outros. Administradores sabem quem enviou, para poder cuidar.
- **Testemunhos** só aparecem depois da aprovação de um administrador. **Comentários em pedidos de oração** também, a não ser os escritos por administradores.
- Ninguém muda o próprio papel, e o app não deixa a casa ficar sem administrador.

## Privacidade e LGPD

- O cadastro pede autorização e guarda quando ela foi dada. A página `/privacidade` explica tudo em linguagem simples. **Peça a alguém de confiança com conhecimento jurídico para revisá-la.**
- Cada pessoa pode corrigir o perfil, baixar os próprios dados e excluir a conta, em **Perfil**. A exclusão é imediata e definitiva.
- Os avisos internos que citavam o nome da pessoa somem junto. Só as listas CSV já baixadas ficam fora do alcance do app.
- Senhas são guardadas embaralhadas (scrypt) e ninguém consegue lê-las, nem o administrador.
- As fotos enviadas são regravadas, o que apaga dados escondidos como o local.
- O modo sem internet guarda só páginas públicas, na versão de quem não entrou.
- Pedidos de oração e conversas falam de fé e saúde, que a lei trata como dados sensíveis. Dê o papel de administrador a poucas pessoas e cuide das listas baixadas.

## Para desenvolvedores

### Tecnologia e por quê

| Escolha | Motivo |
|---|---|
| Next.js (App Router), React e TypeScript | Telas e servidor em um projeto só, com páginas prontas do servidor, leves no celular |
| PostgreSQL com SQL direto (`pg`) | Funciona no Supabase, no Neon ou em qualquer Postgres, sem prender a igreja a um fornecedor |
| PGlite (Postgres embutido) | Mesmo SQL em desenvolvimento e nos testes, sem instalar banco |
| Login próprio (`node:crypto`) | Sem serviço externo. Senha com scrypt, sessão de 30 dias em cookie `httpOnly`, token guardado só como hash, [limite de tentativas](#limites-de-acesso) |
| Zod | Toda entrada é validada no servidor |
| Tailwind CSS e lucide-react | Paleta e ícones da casa em um lugar só |
| Montserrat e Allura locais | Nenhuma chamada a servidor de fontes |
| sharp | Reduz e regrava as fotos enviadas |

A autorização é conferida no servidor em toda leitura e escrita; esconder um botão é só conforto. As ações exigem a mesma origem (CSRF) e os CSVs são protegidos contra fórmulas maliciosas.

### Estrutura

```
db/schema.sql          esquema do banco (pode rodar várias vezes)
docs/                  briefing, decisões e contratos internos
public/                fotos, vídeo, ícones e manifest
scripts/               comandos do banco e do administrador
scripts/recursos/      geram fotos, logo, ícones e vídeo (opcional, Python)
src/app/(site)/        telas públicas e perfil. Em (telas)/ ficam as que sempre existem, com esqueleto de carregamento;
                       fora dela, o que pode não existir (conteúdo com id), para responder 404 de verdade
src/app/(conta)/       entrar, cadastro e senha
src/app/admin/         painel
src/app/api/           fotos, CSV, agenda (.ics), meus dados, saúde
src/components/        interface, por área (ui/ é a base; pwa/sw.js é o service worker)
src/lib/               domínio, datas, CSV, fotos; db/ traz conexão e conteúdo inicial
src/server/            regras e permissões por domínio; acoes/ traz as ações das telas
test/                  testes automáticos
```

Antes de mexer, leia [`docs/CONTRATOS-SERVIDOR.md`](docs/CONTRATOS-SERVIDOR.md) e [`docs/CONTRATOS-UI.md`](docs/CONTRATOS-UI.md).

### Banco

| Grupo | Tabelas |
|---|---|
| Contas | `usuarios`, `sessoes`, `tentativas_login`, `redefinicoes_senha` |
| Cultos | `cultos`, `presencas` (uma por pessoa, culto e data) |
| Avisos | `avisos`, `aviso_interesses` |
| Oração | `pedidos_oracao`, `oracoes`, `comentarios_oracao` |
| Testemunhos | `testemunhos`, `testemunho_glorias` |
| Servir | `ministerios`, `ministerio_membros`, `candidaturas`, `escalas` |
| Cuidado pastoral | `solicitacoes_pastorais`, `trilha_passos` |
| Organização | `tarefas`, `notificacoes` |
| Sistema | `fotos` (o arquivo fica no banco), `configuracoes`, `migracoes` |

Para mudar o esquema, edite `db/schema.sql` com comandos que possam ser repetidos e troque `VERSAO_ESQUEMA` em `src/lib/db/index.ts`. Sem essa troca, os bancos existentes não recebem a mudança. Tabela nova também entra na lista de `scripts/reiniciar.ts` e na lista do RLS, no fim do `schema.sql` (há um teste que confere).

### Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Desenvolvimento |
| `npm run build` e `npm start` | Versão de produção. O `start` precisa de `DATABASE_URL` ou `ARCA_DEMO=1` |
| `npm run lint` · `npm run typecheck` · `npm test` | Verificações |
| `npm run db:migrate` | Aplica o esquema |
| `npm run db:seed` | Cria cultos e ministérios, se ainda não foram criados |
| `npm run db:seed:demo` | O mesmo, mais os exemplos e as contas demo |
| `npm run db:reset` | **Apaga tudo** e recomeça. No Postgres, exige `-- --confirmo` |
| `npm run admin:criar` | Cria ou promove um administrador. Aceita `-- --nome "..." --email ...`, com a senha em `ADMIN_SENHA` |

Com o banco embutido, pare o `npm run dev` antes de rodar comandos `db:*` ou `admin:criar`. O modo instalado e sem internet só funciona na versão de produção.

### Testes

`npm test` roda 103 testes em um banco em memória (um deles só roda em Postgres): datas e próximo culto em vários fusos, contas e senhas, limites de acesso, atualização de um banco antigo, tabelas fechadas para a Data API, papéis, pedidos reservados e anônimos, moderação, presença, escalas, CSV, LGPD e remoção dos exemplos. Para rodar contra um Postgres (o banco é apagado e precisa se chamar `arca_teste`; o teste dos papéis do Supabase só roda se o usuário puder criar papéis):

```bash
ARCA_TESTE_URL=postgres://usuario:senha@localhost:5432/arca_teste npm test
```

Não há testes automáticos de tela no projeto.

## Suposições que fizemos

- **Vídeo:** a gravação do culto não foi recebida. O vídeo da abertura foi montado com as fotos reais, e o arquivo está pronto para ser trocado.
- **Logo:** foi redesenhada a partir de uma imagem de referência de cerca de 150 px. Compare com a original e, se houver o arquivo vetorial, use-o.
- **Conta nova é visitante**, mesmo que a pessoa diga que já é membro. A liderança confirma.
- **Pedido de membresia concluído** transforma o visitante em membro. **Inscrição aprovada** coloca na equipe e transforma em voluntário.
- **Textos dos cultos e dos ministérios**, inclusive a duração dos cultos (60 minutos na terça, 105 nos outros), foram escritos por nós. **A liderança precisa revisar**, principalmente promessas como o espaço para crianças.
- **Endereço, WhatsApp e e-mail** começam vazios, e os líderes de ministério sem nome, porque não foram informados.
- **Recuperação de senha** passa pela liderança enquanto não houver e-mail configurado.
- **Notificações** aparecem dentro do app. Não há aviso na tela bloqueada do celular.

## O que ainda não foi testado

- **Aparelhos de verdade e Safari.** A instalação no iPhone e no Android precisa ser conferida em um celular.
- **Supabase e Neon.** O app foi testado em PostgreSQL 16 comum e no banco embutido, não nesses serviços.
- **Vercel e Netlify.** O build de produção passa e roda no computador, mas nenhuma publicação foi feita.
- **Envio real de e-mail** pela Resend.

Faça uma publicação de teste antes de divulgar o endereço.
