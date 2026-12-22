Você é um time completo de produto, design e engenharia (product designer sênior, engenheiro full-stack sênior e diretor de arte) e vai construir, do zero até funcionar, um aplicativo web completo (PWA instalável) para a Igreja Arca.

Não me faça perguntas. Não entregue só uma landing page, não entregue um protótipo visual com botões mortos e não pare no meio. Tome as decisões que faltarem, documente as suposições no README e entregue o sistema rodando, com build sem erros.

================================================================
1. A MISSÃO — O QUE ESTE APP PRECISA FAZER A PESSOA SENTIR
================================================================

A Igreja Arca tem uma frase que resume tudo: "Arca é casa, Arca é família, um lugar para pertencer."

O maior objetivo deste aplicativo não é ser um site institucional bonito. É fazer qualquer pessoa que abrir o app — principalmente quem nunca foi à igreja, quem está afastado ou quem está chegando pela primeira vez — sentir, em poucos segundos:

- "Eu fui acolhido aqui."
- "Eu faço parte de algo."
- "Existe um lugar pra mim nesta família."
- "Eu sei exatamente qual é o próximo passo que posso dar."

Cada tela, cada texto e cada botão precisam servir a isso. O tom é quente, humano, simples e cheio de fé, sem linguagem fria de sistema corporativo e sem texto genérico com cara de IA. Escreva em português brasileiro natural, como uma igreja de verdade escreveria para a sua família. Nada de lorem ipsum, nada de "Lorem", nada de texto de preenchimento.

O app precisa ser ao mesmo tempo:
(a) uma porta de entrada acolhedora para visitantes;
(b) a casa digital da família Arca durante a semana inteira, não só no domingo;
(c) uma ferramenta de organização real para líderes e administradores.

================================================================
2. CONTEXTO REAL DA IGREJA ARCA
================================================================

- Nome: Igreja Arca
- Instagram oficial: @igrejaarcaa (https://www.instagram.com/igrejaarcaa/)
- Pastor: Paulo Roberto (@opaulo.roberto)
- Identidade: "Arca é casa, Arca é família, um lugar para pertencer."
- A vida da igreja gira em torno de: adoração e louvor com a igreja de mãos levantadas e coração aberto, Palavra, oração uns pelos outros, comunhão à mesa (Santa Ceia), batismo nas águas como celebração de vidas que declaram pertencer a Jesus, encontros de mulheres, encontro de homens de madrugada, cuidado com famílias e acolhimento de quem está chegando.
- A igreja viveu recentemente o seu primeiro batismo, celebrado como festa da família — o tema "novo começo / pertencer a Jesus" é central.
- Endereço físico: NÃO invente um endereço. Deixe um campo de endereço claramente editável nas configurações do admin, exibido no app como "Endereço da Igreja Arca — configure no painel" até ser preenchido, com botão "Como chegar" pronto para abrir o mapa quando o endereço existir.

Horários fixos de culto (use exatamente estes, como cultos recorrentes semanais):
1. Terça-feira, 05h30 — Culto dos Homens (encontro de madrugada)
2. Quinta-feira, 20h00 — Culto da Quinta (culto durante a semana)
3. Domingo, 10h00 — Culto da Manhã
4. Domingo, 20h00 — Culto da Noite

O app deve calcular automaticamente a próxima ocorrência de cada culto a partir da data/hora atual, mostrar contagem regressiva para o próximo culto e nunca exibir datas fixas vencidas.

================================================================
3. IDENTIDADE VISUAL — SIGA ISTO À RISCA
================================================================

Paleta oficial da Arca (não invente outra):
- Branco quente / off-white: #FAF6EF (fundo principal claro)
- Branco puro: #FFFFFF (cards)
- Preto quente: #14110D (texto principal e fundos escuros)
- Bege: #E7DAC4 e #D8C3A5 (superfícies, destaques suaves, bordas quentes)
- Marrom escuro: #4A3222 (cor primária da marca, botões principais, títulos de destaque)
- Marrom profundo: #2B1D12 (rodapés, hero escuro, painel admin)

Regras de cor:
- Proibido gradiente roxo, azul neon, verde-limão ou qualquer cor fora da paleta acima. O app inteiro precisa parecer bege/marrom/preto/branco, quente e elegante.
- Acentos só podem ser tons derivados de marrom/bege (ex.: dourado queimado #B98A4E em detalhes pequenos).

Tipografia:
- Títulos: Montserrat (700/800), com tracking levemente apertado.
- Texto e interface: Montserrat (400/500/600) ou Arial/Helvetica como alternativa limpa.
- Pode usar uma fonte script elegante APENAS para a palavra "Arca" no logotipo e em no máximo um detalhe emocional por tela (ex.: "família"), nunca no corpo do texto.

Logotipo:
- O arquivo 00-logo-perfil-instagram.jpg mostra a logo atual: círculo fino branco sobre fundo preto, "IGREJA" em caixa alta pequena e "Arca" em script grande cruzando o círculo.
- Recrie essa logo em vetor (SVG) com fidelidade — círculo fino, "IGREJA" em Montserrat caixa alta com espaçamento largo e "Arca" em script — para usar nítida em qualquer tamanho, nas versões clara (sobre preto/marrom) e escura (sobre bege/branco). Gere também os ícones do PWA a partir dela.

Direção de arte (quero algo extremamente visual e bonito, nível prêmio de design, mas acolhedor):
- Use o formato de ARCO como elemento visual recorrente (máscaras de imagem em arco, arcos decorativos, topo arredondado de cards e do hero) — é a assinatura visual da "Arca" como porta/casa.
- Fotografia real em tela cheia com overlays quentes em marrom/preto translúcido, nunca foto de banco de imagem genérica.
- Muito respiro, hierarquia tipográfica forte, títulos grandes e emocionais, cards com cantos generosos (20–28px), sombras suaves e quentes.
- Microinterações suaves: transições de tela, entrada de cards, hover/toque com resposta, animação de confirmação de presença e de "orei por você". Respeite prefers-reduced-motion.
- Ícones: biblioteca de ícones de linha consistente (ex.: Lucide). Proibido usar emoji como ícone de interface.
- Nada de visual de "template de igreja genérico", nada de dashboard corporativo frio, nada de todos os cards iguais.

================================================================
4. ARQUIVOS QUE ESTOU TE ENVIANDO — USE TODOS
================================================================

Junto com este prompt vão imagens e um vídeo reais da Igreja Arca, filmados em culto. Use-os de verdade no app (hero, seções, cards, fundos), com tratamento de cor quente e cortes inteligentes (object-fit/object-position bem pensados para mobile e desktop). Não substitua por imagens de estoque.

- 00-logo-perfil-instagram.jpg — logo atual (referência para recriar em SVG)
- 01-hero-adoracao-bracos-abertos.jpg — adoração de braços abertos (hero principal)
- 02-louvor-cantoras.jpg — equipe de louvor cantando (seção Louvor/Ministérios)
- 03-igreja-adorando.jpg — igreja adorando (Início/Testemunhos)
- 04-oracao-de-joelhos.jpg — oração de joelhos (Oração e Comunhão)
- 05-louvor-voz.jpg — voz do louvor (hero secundário/Ministérios)
- 06-maos-levantadas-oracao.jpg — mãos levantadas em oração (Oração)
- 07-familia-igreja.jpg — família na igreja, várias gerações (Família/Batismo/Fazer parte)
- 08-maos-levantadas-comunhao.jpg — mãos levantadas em comunhão (Testemunhos/Comunhão)
- 09-alegria-adoracao.jpg — alegria adorando (Voluntariado/Servir)
- 10-video-hero-culto-15s.mp4 — vídeo curto do culto (hero em movimento, mudo, loop, com poster e fallback para imagem em conexões lentas/reduced-motion)

Se o ambiente não preservar os arquivos enviados, incorpore as imagens no projeto da forma que conseguir e documente no README como substituí-las. O app não pode ficar sem imagem nenhuma.

================================================================
5. FORMATO DO PRODUTO — PWA INSTALÁVEL
================================================================

- Aplicativo web responsivo, mobile-first (funciona perfeito a partir de 360px) e lindo no desktop.
- PWA completo: manifest.json com nome "Igreja Arca", nome curto "Arca", ícones 192/512 (incluindo maskable), theme-color marrom escuro, display standalone, tela de abertura coerente com a marca.
- A pessoa precisa conseguir abrir no Safari/Chrome, tocar em "Adicionar à Tela de Início" e usar como aplicativo. Inclua dentro do app uma tela/seção "Instale o app da Arca" com instruções passo a passo para iPhone (Safari) e Android (Chrome), e o botão de instalação quando o navegador oferecer (beforeinstallprompt).
- Service worker com cache do shell do app para abrir rápido e funcionar offline nas telas principais já visitadas.
- SEO e compartilhamento: title, description, Open Graph com imagem do culto, favicon da logo.

================================================================
6. ESTRUTURA E NAVEGAÇÃO
================================================================

Navegação principal (mobile: barra inferior fixa com os 5 itens centrais + acesso ao restante; desktop: topo ou lateral elegante):
1. Início
2. Cultos (horários + confirmar presença)
3. Testemunhos
4. Oração (comunhão)
5. Avisos
6. Servir (voluntariado)
7. Batismo & Família (quero me batizar / quero fazer parte)
8. Organização (ministérios, calendário e escalas)
9. Minha Conta / Perfil
10. Painel Admin (visível só para administradores)

Regras de acesso:
- Visitante sem conta pode navegar, ver cultos, testemunhos, avisos e a página de boas-vindas.
- Para confirmar presença, escrever testemunho, pedir oração, se voluntariar ou pedir batismo, a pessoa cria uma conta (fluxo rápido e acolhedor, sem burocracia).
- Papéis: visitante, membro, voluntário, líder e administrador. Cada papel enxerga e faz só o que deve.
- Somente administradores publicam avisos/eventos, moderam conteúdo e veem listas completas de presença e cadastros.

================================================================
7. CONTA E PERFIL — "FAÇA PARTE DA FAMÍLIA"
================================================================

- Cadastro com: nome completo, e-mail, telefone/WhatsApp, senha, data de nascimento (opcional), como conheceu a Arca, "você já é membro?", "você já foi batizado?", ministérios de interesse e consentimento de uso de dados (LGPD) em linguagem simples.
- Login, sair, recuperar senha (fluxo completo na interface) e edição de perfil.
- Perfil com avatar (iniciais em círculo bege/marrom quando não houver foto), minha jornada (visitante → membro → voluntário), meus cultos confirmados, meus pedidos de oração, meus testemunhos, minhas candidaturas e próximos passos sugeridos ("seu próximo passo na família").
- Mensagem de boas-vindas personalizada pelo nome, com tom de família: ex. "Que bom te ver aqui, [nome]. Você faz parte desta casa."

================================================================
8. TELA INICIAL — A PORTA DA CASA
================================================================

A home precisa abraçar a pessoa e organizar a semana dela:
- Hero em tela cheia com o vídeo/foto do culto, logo, a frase "Arca é casa, Arca é família, um lugar para pertencer" e dois caminhos claros: "Confirmar presença no próximo culto" e "É minha primeira vez".
- Saudação personalizada conforme horário e nome (quando logado).
- Card do PRÓXIMO CULTO com contagem regressiva ao vivo, dia/horário, botão de confirmar presença e botão "convidar alguém" (compartilhar via WhatsApp/link).
- Os 4 cultos da semana em cards visuais.
- Versículo do dia (rotativo, tradução em português de domínio público ou paráfrase claramente identificada) com botão de compartilhar.
- Avisos recentes publicados pelo admin.
- Testemunho em destaque.
- Pedidos de oração recentes com botão "orei por você".
- Atalhos emocionais: "Quero me batizar", "Quero servir", "Preciso de oração", "Quero fazer parte".
- Seção "Primeira vez na Arca?" explicando com carinho o que esperar, quanto dura um culto, que pode vir como está, que há espaço para crianças e que alguém da equipe de acolhimento vai recebê-la.
- Rodapé completo: logo, horários, Instagram @igrejaarcaa, endereço editável e "Instale o app".

================================================================
9. CULTOS E CONFIRMAÇÃO DE PRESENÇA
================================================================

- Página de cultos com os 4 cultos recorrentes, descrição acolhedora de cada um (Homens terça 05h30, Quinta 20h, Domingo 10h e Domingo 20h), próxima data calculada automaticamente e contagem regressiva.
- Confirmar presença com um toque (e cancelar), informando quantos acompanhantes vão e se haverá crianças (para a equipe se preparar).
- Após confirmar: tela de celebração acolhedora, lembrete dentro do app, opção de adicionar ao calendário do celular (arquivo .ics) e de convidar alguém pelo WhatsApp.
- Histórico das minhas presenças confirmadas.
- No admin: lista de confirmados por culto (nome, acompanhantes, crianças, telefone), total esperado e exportação CSV.

================================================================
10. TESTEMUNHOS — ABA AMPLA E VIVA
================================================================

Esta é uma das abas mais importantes. Ela precisa mostrar o que Deus tem feito na vida das pessoas:
- Mural visual de testemunhos (grade tipo masonry com fotos reais da Arca intercaladas), busca e filtros por categoria: Novo começo, Cura, Família restaurada, Provisão, Libertação, Batismo, Resposta de oração.
- Cada testemunho: título, história completa, nome (ou anônimo), categoria, data, versículo relacionado (opcional) e botão "Glória a Deus" com contador.
- Leitura completa em página/modal bonito e confortável, com compartilhar (WhatsApp/link).
- Formulário "Contar meu testemunho": título, categoria, história, versículo, foto opcional, opção de publicar como anônimo.
- Todo testemunho enviado entra como "aguardando aprovação" e só aparece publicamente após o admin aprovar (moderação no painel).
- Popule com pelo menos 8 testemunhos de exemplo bem escritos, em português natural e variado, marcados no README como conteúdo de exemplo editável pelo admin.

================================================================
11. AVISOS E EVENTOS — SÓ ADMIN PUBLICA
================================================================

- Mural de avisos com categorias: Aviso, Evento, Santa Ceia, Batismo, Encontro de Mulheres, Encontro de Homens, Ação Social, Jovens.
- Cada aviso: título, texto, data/horário do evento, imagem, fixado no topo quando importante e botão de confirmar interesse/presença quando for evento.
- Somente administradores criam, editam, fixam e excluem avisos. Membros apenas leem e interagem.
- Central de notificações dentro do app: novo aviso, culto se aproximando, testemunho aprovado, pedido de oração respondido.

================================================================
12. ORAÇÃO E COMUNHÃO
================================================================

- Mural de pedidos de oração: a pessoa escreve o pedido, escolhe se é público (toda a família ora) ou privado (só equipe de intercessão/liderança vê).
- Botão "Orei por você" com contador e estado visual de que já orou; comentários curtos de apoio, com moderação.
- Marcar pedido como "Deus respondeu" e transformar em testemunho (ligação entre as duas abas).
- Filtros: recentes, urgentes, respondidos. Destaque visual respeitoso para pedidos urgentes.
- Seção de comunhão: próximos encontros (mulheres, homens, Santa Ceia), convite para participar e botão de confirmar presença nesses encontros também.

================================================================
13. SERVIR — VOLUNTARIADO
================================================================

- Página "Sirva com a gente" explicando que servir é pertencer, com os ministérios da casa em cards visuais: Acolhimento/Recepção, Louvor, Mídia (foto, vídeo e projeção), Kids (crianças), Intercessão, Organização e Eventos, Ação Social, Preparação da Casa.
- Cada ministério: o que faz, quando serve, perfil de quem combina e vagas/aberturas.
- Formulário de candidatura: ministério desejado, disponibilidade (quais cultos/dias), experiência (opcional), "por que você quer servir?" e telefone.
- Acompanhamento do status da candidatura (recebida → em conversa → aprovada) e, quando aprovado, escala dos próximos cultos em que vai servir com confirmação de escala.
- Admin: lista de candidaturas, aprovação, montagem de escala por culto e ministério.

================================================================
14. BATISMO & FAMÍLIA — PRÓXIMOS PASSOS DE FÉ
================================================================

- Página emocionante sobre batismo: o que significa, por que descer às águas, como é o dia, o que levar, com a foto da família/igreja e convite claro.
- Formulários separados e simples: "Quero me batizar", "Quero fazer parte da Igreja Arca (membresia)", "Aceitei Jesus / quero me reconciliar" e "Quero conversar com um pastor".
- Trilha do novo convertido: checklist de próximos passos (primeiro culto, conversa pastoral, batismo, entrar em um ministério, servir) que a pessoa acompanha no perfil.
- Admin recebe todas essas solicitações organizadas por tipo, com status de acompanhamento (novo, em conversa, concluído).

================================================================
15. ORGANIZAÇÃO DA IGREJA
================================================================

- Visão da organização: ministérios, o que cada um faz e quem lidera (nomes de líderes editáveis no admin; não invente nomes de pessoas reais além do pastor Paulo Roberto — use "Liderança do ministério" como texto editável).
- Calendário mensal visual com cultos recorrentes e eventos/avisos publicados.
- Escalas: visualização de escala por culto (louvor, mídia, acolhimento, kids, intercessão), editável pelo admin/líder.
- Para líderes/admin: tarefas simples da semana (criar, concluir, responsável) para organizar a casa.

================================================================
16. PAINEL DO ADMINISTRADOR
================================================================

Dashboard completo e bonito (mesma identidade visual, sem cara de sistema genérico):
- Números da casa: membros cadastrados, presenças confirmadas no próximo culto, novos cadastros da semana, testemunhos aguardando aprovação, pedidos de oração ativos, candidaturas de voluntários e interessados em batismo/membresia.
- Publicar/editar/fixar/excluir avisos e eventos.
- Moderar testemunhos e comentários (aprovar/recusar).
- Ver e exportar (CSV) listas: presença por culto, membros, voluntários, batismo/membresia.
- Gerenciar usuários e papéis (promover a voluntário, líder ou admin).
- Montar escalas e acompanhar solicitações pastorais.
- Configurações editáveis: endereço, horários dos cultos, Instagram, WhatsApp da igreja, texto de boas-vindas.

================================================================
17. DADOS, TECNOLOGIA E QUALIDADE
================================================================

- Escolha uma stack moderna e justificável no README (ex.: React/Next.js + TypeScript + Tailwind, ou equivalente). Código organizado em componentes, sem arquivo único gigante.
- Persistência real: se o ambiente permitir backend/banco (ex.: Supabase ou Firebase), implemente autenticação, tabelas e regras de acesso por papel, com o esquema documentado e script de criação. Se não permitir, implemente uma camada de dados completa com persistência local (localStorage/IndexedDB) e seed inicial, arquitetada para migrar ao backend sem reescrever a interface. Em nenhum caso deixe ações sem persistir.
- Toda ação precisa funcionar de verdade: cadastrar, logar, confirmar/cancelar presença, enviar e moderar testemunho, publicar aviso, pedir oração e orar, candidatar-se, solicitar batismo, montar escala, exportar CSV, notificações internas.
- Estados vazios acolhedores, carregamento elegante (skeletons na paleta), mensagens de sucesso e erro em português humano, validação de formulários.
- Acessibilidade: contraste suficiente, foco visível, navegação por teclado, textos alternativos nas imagens, alvos de toque confortáveis e opção de fonte maior pensando nos mais velhos da igreja.
- Performance: imagens otimizadas e lazy, vídeo do hero leve com poster, sem travar no celular.
- Segurança e privacidade: senhas nunca em texto puro no backend, dados privados de oração visíveis só para quem deve, LGPD respeitada nos formulários.

Contas de demonstração (crie e documente no README):
- Admin: admin@igrejaarca.exemplo / ArcaAdmin2026
- Membro: membro@igrejaarca.exemplo / ArcaMembro2026
- (Visitante navega sem conta.)

================================================================
18. CRITÉRIOS DE ACEITAÇÃO — CONFIRA ANTES DE ENTREGAR
================================================================

[ ] Abre no celular e no desktop sem quebrar, a partir de 360px.
[ ] É instalável como PWA (manifest, ícones, service worker, instruções iPhone/Android).
[ ] Hero com vídeo/foto real da Arca, frase da casa e próximo culto com contagem regressiva correta.
[ ] Os 4 cultos certos (ter 05h30 homens, qui 20h, dom 10h, dom 20h) com próxima data automática.
[ ] Cadastro, login, perfil e papéis funcionando; admin enxerga o que membro não enxerga.
[ ] Confirmar/cancelar presença persiste e aparece na lista do admin com exportação CSV.
[ ] Testemunhos: mural, filtros, leitura, envio, moderação e "Glória a Deus" funcionando.
[ ] Avisos: só admin publica; membro lê e confirma interesse.
[ ] Oração: pedido público/privado, "orei por você", comentários e "Deus respondeu".
[ ] Voluntariado: ministérios, candidatura, status e escala.
[ ] Batismo/membresia/conversa pastoral: formulários chegam ao admin com status.
[ ] Organização: ministérios, calendário e escalas editáveis.
[ ] Paleta bege/marrom/preto/branco e Montserrat em tudo; nenhum gradiente roxo, nenhum emoji-ícone, nenhuma foto de estoque, nenhum lorem ipsum, nenhum botão morto.
[ ] Build final sem erros e README em português com: como rodar, como publicar (ex.: Vercel/Netlify), contas demo, como trocar imagens/logo/endereço/horários e suposições feitas.

Entregue o projeto completo e rodando. Capriche como se esta fosse a casa digital da sua própria família — porque para muita gente, este app vai ser a primeira porta da Igreja Arca.
