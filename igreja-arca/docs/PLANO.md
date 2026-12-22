# Plano e decisões (leitura obrigatória junto com BRIEFING.md)

- Projeto independente em `/home/user/claude/igreja-arca` (npm, lockfile próprio). NÃO tocar no resto do repositório (é outro produto, "Tracker"); não entrar no pnpm workspace.
- Stack: Next.js (App Router, estável atual) + TypeScript strict + Tailwind + lucide-react. Fontes locais, sem rede no build: Montserrat pelo pacote @fontsource-variable e Allura em `src/fontes`.
- Backend real, um único caminho de código: PostgreSQL. Com `DATABASE_URL` usa Postgres (Supabase/Neon em produção); sem ela usa PGlite embutido em `.data/` para rodar com `npm run dev` sem instalar nada. SQL em `db/schema.sql`; migração e seed idempotentes. Em produção sem DATABASE_URL, falhar com mensagem clara (salvo flag explícita de demo).
- Auth própria: senha com scrypt + salt, sessão em cookie httpOnly/SameSite=Lax com token aleatório guardado como hash, proteção CSRF por checagem de Origin, limite de tentativas. Autorização SEMPRE no servidor, por papel (visitante<membro<voluntario<lider<admin).
- Recuperar senha: token de uso único com validade. Se RESEND_API_KEY existir, envia e-mail; senão o pedido aparece no painel admin com link para a liderança enviar pelo WhatsApp. A tela pública nunca revela se o e-mail existe nem mostra o link.
- Contas demo só no seed de demonstração; em produção o seed demo é opt-in e existe comando para criar o admin real. README avisa para não usar senhas demo em produção.
- Fuso: tudo em America/Sao_Paulo, com função pura testada para a próxima ocorrência (independente do fuso do servidor/navegador).
- Presença é por OCORRÊNCIA (culto + data). Horários editáveis no admin.
- Pedido privado: nunca sai do servidor para quem não é autor, líder/intercessão ou admin. Testemunho anônimo: o nome do autor nunca vai no payload público (inclusive ids que o revelem); o admin vê. Telefone e listas de presença só para admin.
- CSV protegido contra injeção de fórmula (= + - @) e com BOM UTF-8.
- Fotos enviadas: reduzidas no cliente, validadas no servidor (tipo real, tamanho), gravadas no banco, servidas por rota que respeita a moderação.
- Service worker NUNCA guarda respostas autenticadas/privadas de API ou HTML de admin/perfil; limpar caches no logout.
- O vídeo 10 não foi recebido: hero usa um vídeo montado de fotos reais, com o mesmo nome de arquivo para troca direta.
- Conteúdo de exemplo (testemunhos, avisos, pedidos) é fictício e precisa ser marcado no banco (`exemplo=true`) e identificado discretamente na interface e no painel, com ação admin "remover conteúdo de exemplo". Não associar depoimento fictício ao rosto de pessoa real das fotos: fotos entram no mural como blocos independentes, sem nome.
- Não inventar endereço, WhatsApp, nomes de líderes (exceto Pr. Paulo Roberto), estatísticas nem declarações do pastor.
- Rotas: / , /cultos, /testemunhos, /testemunhos/novo, /testemunhos/[id], /oracao, /avisos, /avisos/[id], /servir, /servir/[id], /batismo, /organizacao, /perfil, /entrar, /cadastro, /recuperar-senha, /redefinir-senha, /primeira-vez, /instalar, /notificacoes, /privacidade, /offline, /admin/*.
- Rigor visual: paleta e fontes do briefing apenas; sem emoji; sem gradiente roxo; arcos como assinatura; composições variadas entre telas.
