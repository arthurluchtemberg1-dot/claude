# Contratos da interface

Importe de `@/components/ui` (índice) ou do arquivo. A fonte da verdade são os tipos. Contratos de dados: `CONTRATOS-SERVIDOR.md`.

## 1. Pastas por área

| Área | Rotas | Componentes próprios |
|---|---|---|
| A | `(site)/page.tsx`, `primeira-vez`, `cultos`, `instalar`; manifest, `src/components/pwa/sw.js` (servido em `/sw.js` por `src/app/sw.js/route.ts`), SEO | `src/components/{inicio,cultos,instalar,pwa}` |
| B | `testemunhos`, `testemunhos/[id]`, `oracao`, `avisos`, `avisos/[id]`, `notificacoes` | `src/components/{testemunhos,oracao,avisos,notificacoes}` |
| C | `servir`, `batismo`, `organizacao`, `perfil`, `privacidade` | `src/components/{servir,batismo,organizacao,perfil}` |
| D | `src/app/admin/**` (inclusive o layout) | `src/components/admin` |

- Todas as telas já estão prontas. A divisão acima serve para achar onde cada coisa mora.
- Não mude `src/components/{ui,shell,conta,sessao,marca}` nem `globals.css`. Faltou algo? Crie na sua pasta e registre no relatório. Exceção: `metadata` e o registro do service worker ficam em `src/app/layout.tsx`.

## 2. Convenções de layout

- `(site)/layout.tsx` já traz topo, `<main id="conteudo">`, rodapé e barra inferior. **Não** crie outro `<main>`, `<header>` fixo ou rodapé. O espaço do topo e da barra já está resolvido.
- Toda página começa com `CabecalhoPagina` (um único `<h1>`) e segue com `Secao` ou `Recipiente`. Não invente larguras: `Recipiente` (78rem) ou `Recipiente estreito` (50rem, leitura).
- Sobre superfície escura ou foto use a classe `tom-escuro`; ela ajusta texto, `text-suave`, linhas e foco. Dentro dela, para um card claro, use `tom-claro`. `Secao tom="escuro"` e `Card tom="escuro"` já fazem isso.
- Hero próprio que passa por baixo do topo: ponha `data-topo="escuro"` no elemento e `pt-(--altura-topo)` ou mais no conteúdo. O menu fica transparente e claro até rolar. Não use isso com fundo claro.
- Algo fixo embaixo: `bottom-[calc(var(--altura-barra)+env(safe-area-inset-bottom))]`. Camadas: topo e barra `z-40`; modais e toasts usam a camada superior do navegador.
- Pontos de quebra: a barra inferior existe até 1023px; o menu do topo começa em `lg` (1024px). Confira 360, 768 e 1440, e também com "Letras maiores".

### Tokens
- Cores (a paleta do Tailwind foi desligada; `bg-gray-100`, `text-red-600` etc. não existem): `creme branco preto bege areia marrom profundo dourado suave linha campo alerta`.
  - Texto: herda `preto`; títulos `text-marrom`; secundário `text-suave`. Sobre fundo `bege` ou `areia`, texto secundário em `text-marrom` (o suave perde contraste).
  - `dourado` é detalhe. Como texto, só sobre `profundo`/`preto`.
- Texto: `text-exibir` (só h1), `text-titulo` (h2 de seção), `text-secao` (h3 grande), `text-cartao` (título de card), `text-guia` (introdução). Já incluem peso e tracking. Mínimo 15px (`text-[0.9375rem]`); selos 13px.
- Cantos: `rounded-cartao` (24px), `rounded-campo` (16px), `rounded-full`. Sombras: `shadow-suave`, `shadow-alta`.
- Arco: `arco-baixo` (topo abatido, cards), `arco-baixo-reto` (faixa que sobe em arco), `arco` dentro de um pai `arco-caixa` (semicírculo exato). Nunca use `rounded-t-full` com cantos inferiores grandes: o navegador achata o pé.
- Movimento: `animate-surgir` (entrada), `ao-rolar` (entrada na rolagem), `duration-200 ease-casa` (hover/toque). prefers-reduced-motion já é tratado.
- `<Manuscrita>` em **no máximo um** trecho por tela, dentro de um título.
- Ícones só `lucide-react`, `strokeWidth` 1.7 a 1.9, `aria-hidden`. Instagram: `IconeInstagram`.
- Escrita: frases curtas, sem travessão, sem emoji, sem texto em caixa alta, sem rótulo pequeno acima do título. Composições diferentes entre telas; nem tudo é card.

## 3. Componentes

### Botões
```tsx
<Botao variante="primario" tamanho="medio" icone={Check} iconeDepois={ArrowRight} largo carregando={enviando} onClick={...}>Confirmar</Botao>
<LinkBotao href="/cultos" variante="contorno">Ver os cultos</LinkBotao>
<LinkBotao href={urlMapa} externo>Como chegar</LinkBotao>
<BotaoIcone icone={X} rotulo="Fechar" onClick={...} />
```
`variante`: `primario` | `claro` (principal sobre foto/escuro) | `suave` | `contorno` (serve nos dois tons) | `texto` | `perigo`. `tamanho`: `pequeno` 44px | `medio` 48px | `grande` 56px. `type` padrão é `button`. `classesBotao({...})` devolve só as classes.
Em **Server Components** não passe ícones (`icone={X}`) para componentes client: funções não atravessam a fronteira. `Botao`, `LinkBotao`, `EstadoVazio`, `Selo` e `Card` são neutros e aceitam; `BotaoComConta`, `BotaoCompartilhar`, `GrupoRadio` só recebem ícone a partir de um componente client.

### Exige conta (`@/components/conta/BotaoComConta`)
```tsx
<BotaoComConta motivo="oracao" onClick={abrirFormulario}>Pedir oração</BotaoComConta>
const comConta = useComConta("gloria"); <button onClick={comConta(() => executar({ id }))} />
```
Visitante vai para `/entrar` com frase acolhedora e volta para a mesma tela. `voltar="/batismo#batizar"` muda o destino. `motivo`: `presenca testemunho gloria oracao servir batismo encontro`. Links prontos: `linkConta("/cadastro", voltar, motivo)` em `@/components/conta/motivos`.
`useSessao()` (`@/components/sessao/ProvedorSessao`) → `{ nome, papel, foto } | null`, em componentes client. No servidor, `atorAtual()`.

### Formulários e ações
```tsx
const { executar, enviando, erro, campos } = useAcao(acaoPedirOracao, { aoSucesso: (dados) => fechar() });
<Formulario erros={campos} className="space-y-5" aoEnviar={(d, form) => executar({ texto: String(d.get("texto")), urgente: d.get("urgente") === "on" })}>
  <CampoTexto rotulo="Título" nome="titulo" required erro={campos.titulo} ajuda="..." opcional />
  <CampoSenha .../> <CampoArea rotulo="Pedido" nome="texto" maxLength={600} contador erro={campos.texto} />
  <CampoSelecao rotulo="Categoria" nome="categoria" vazio="Escolha" opcoes={["A", { valor: "b", rotulo: "B" }]} />
  <CampoMarcacao rotulo="É urgente" nome="urgente" />
  <GrupoRadio legenda="Quem pode ver?" nome="visibilidade" padrao="publico" colunas={2} opcoes={[{ valor, rotulo, descricao, icone }]} />
  <GrupoMarcacao legenda="Dias" nome="dias" opcoes={[...]} />   {/* d.getAll("dias") */}
  <Botao type="submit" carregando={enviando}>Enviar</Botao>
</Formulario>
```
- `useAcao(acao, { aoSucesso, aoErro, mensagem, toastErro })` já faz: toast de sucesso (`mensagem` do servidor; `mensagem: false` silencia), toast de erro geral, ida ao login se a sessão caiu e aviso de internet. Erros por campo não viram toast. Também devolve `limparErros()`.
- `Formulario` mantém o que foi digitado se der erro e leva o foco ao primeiro campo com problema. Para limpar após sucesso, feche o modal ou chame `form.reset()`.
- `nome` de cada campo = chave usada em `campos` pelo servidor. `GrupoRadio` e `GrupoMarcacao` aceitam modo controlado (`valor/aoMudar`, `valores/aoMudar`); `GrupoRadio compacto` põe Sim/Não lado a lado no celular. Avulso: `<MensagemErro>`.

### Modal, confirmação, toast (client)
```tsx
<Modal aberto={aberto} aoFechar={fechar} titulo="Contar meu testemunho" texto="..." tamanho="pequeno|medio|grande" travado={enviando} acoes={<Botao>...</Botao>}>...</Modal>
const confirmar = useConfirmar(); if (await confirmar({ titulo: "Excluir este aviso?", texto: "...", confirmar: "Excluir", perigo: true })) ...
const toast = useToast(); toast.sucesso("..."); toast.erro("...");
```
Com um modal aberto o resto da página fica inerte, inclusive o toast (visível, mas não anunciado nem clicável). Por isso, em formulário dentro de modal use `toastErro: false` e mostre `<div role="alert"><MensagemErro>{erro}</MensagemErro></div>`.
O conteúdo do modal é desmontado ao fechar (o estado interno zera). No celular ele sobe de baixo.

### Fotos
```tsx
<FotoArco foto="familia" forma="arco|arco-baixo|janela|livre" proporcao="4/5" veu tamanhos="(min-width: 64rem) 30vw, 90vw" classeCaixa="w-full">texto sobre a foto</FotoArco>
<div className="relative h-80 overflow-hidden"><Foto foto="igreja" corte="faixa" /></div>
```
`foto`: `hero louvor igreja joelhos voz maosOracao familia comunhao alegria`. `corte`: `retrato` | `faixa` | `auto` | `topo` (cabeçalho imersivo). Para não repetir foto em uma tela, use `semRepetir` de `@/lib/fotos`. `janela` é o arco com fio dourado (deixe 16px livres em volta). `prioridade` só na foto da primeira dobra; `decorativa` quando a legenda já diz tudo. `fotoChave` do banco: use `fotos[chave as NomeFoto] ?? fotos.igreja`.

### Estrutura
- `CabecalhoPagina forma=`: `"imersivo"` (`foto`, `altura="alta|media"`), `"portal"` (`foto`, `invertido`), `"trio"` (`fotos` com três nomes), `"soleira"` (marrom, sem foto), `"simples"`. Comuns: `titulo`, `texto`, `acoes`, `children`. No imersivo e na soleira os botões são `claro` e `contorno`. Sugestão de partida: cultos e oração imersivo; testemunhos trio; servir, batismo e primeira-vez portal; instalar soleira; avisos, organização, perfil, notificações e privacidade simples.
- `Secao`: `titulo texto acao tom="creme|bege|escuro" arco id`. Com `id` serve de âncora (`/batismo#batizar`, `/servir#escala`).
- `Card`: `tom="branco|bege|contorno|escuro"`, `forma="reto|arco"`, `semRespiro`, `interativo`, `como="li"`.
- `Selo tom="neutro|espera|andamento|feito|alerta|claro" icone`. Status do domínio: `<Selo tom={TOM_STATUS[status]}>{ROTULO_STATUS_...[status]}</Selo>`. Conteúdo com `exemplo: true`: `<SeloExemplo />`, sempre visível.
- `Avatar nome={nome | null} foto={urlFoto(id)} tamanho="pequeno|medio|grande|enorme"` (decorativo: escreva o nome ao lado; `null` = anônimo).
- `EstadoVazio icone titulo texto acao`. `Esqueleto className arco`, `EsqueletoTexto linhas`, `EsqueletoCard`, `EsqueletoPagina cards`. O carregamento geral já existe; crie `loading.tsx` na rota só se a forma for muito diferente.
- `Abas rotulo abas={[{ id, rotulo, contagem, conteudo }]} inicial` (ou `ativa/aoMudar`). `Filtros rotulo opcoes={[{ valor, rotulo, contagem, href }]} valor aoMudar`: com `href` filtra pela URL.
- `ContagemRegressiva alvo fim agora formato="blocos|linha" aoTerminar`. `agora` é o `new Date()` da própria página no servidor; é o que evita erro de hidratação. `useAgora(agora)` devolve o relógio em ms.
- `BotaoCompartilhar texto caminho="/testemunhos/123" titulo tituloJanela variante`: WhatsApp, copiar e menu do aparelho. Não ponha o link em `texto`.

### Shell
- Preferência "Letras maiores": `ControleFonte` (`@/components/shell/Fonte`), cookie `arca_fonte`. Variante CSS: `fonte-maior:`. C pode colocá-lo no perfil.
- Sair: `const { sair, saindo } = useSair()` (`@/components/shell/useSair`). Ao excluir a conta chame também `limparCaches()` do mesmo arquivo. O logout envia `{ tipo: "LIMPAR_CACHES" }` ao service worker e apaga todos os caches: A precisa tolerar isso.
- Menus: `src/components/shell/navegacao.ts`. Organização aparece para todos; o painel, só para admin.
- Telas que sempre existem ficam em `(site)/(telas)` e `admin/(telas)`, onde há `loading.tsx`: ali um `redirect()` pode sair depois do início do envio, com status 200. O que pode não existir (`avisos/[id]`, `servir/[id]`, `testemunhos/[id]`, `admin/avisos/[id]`, `admin/ministerios/[id]`, `[...caminho]`) fica FORA de `(telas)` e sem `loading.tsx` acima: assim `notFound()` responde 404. Não mova. Confira o papel antes de buscar dados.
- Erros: `(site)/error.tsx`, `(site)/not-found.tsx` (chame `notFound()`), `app/error.tsx`, `app/global-error.tsx`.

## 4. Antes de entregar
`npm run lint`, `npm run typecheck`, e a tela vista em 360, 768 e 1440 com teclado. Para testar em paralelo use portas próprias; o PGlite aceita um processo por pasta de dados.
