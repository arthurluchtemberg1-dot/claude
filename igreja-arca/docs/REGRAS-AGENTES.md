# Regras para quem monta as telas
- Leia antes: BRIEFING.md, PLANO.md, CONTRATOS-UI.md, CONTRATOS-SERVIDOR.md.
- Quatro agentes trabalham ao mesmo tempo. Edite só a sua área (rotas e `src/components/<área>`). Falha ou lacuna na base (src/server, src/lib, src/components/ui|shell, db): faça só correção pequena, pontual e compatível, relendo o arquivo antes; relate-a. Não reformate arquivos alheios.
- Faça você mesmo, sem criar outros agentes. Sem commit, push ou mudança de dependências.
- Para rodar: não use `.next` nem `.data` do projeto. Copie o projeto para `/tmp/claude-0/s/296777775600/scratchpad/<área>` (node_modules com `cp -al`, não symlink), com banco próprio, e sincronize de novo com rsync antes de cada validação. Portas: A 3110, B 3120, C 3130, D 3140. Encerre só processos seus e apague sua cópia no fim.
- Playwright e Chromium já instalados: `require('playwright')`.
- Nada de botão morto, texto genérico, emoji, cor fora da paleta ou dado inventado (endereço, WhatsApp, líderes, números, falas do pastor). Erro dentro de modal aparece no modal. Estados vazio, carregando, erro e sucesso sempre tratados.
- Visual com ambição: composição própria em cada tela, não repetição de cards iguais. Olhe capturas em 360, 768 e 1440 e refine.
- Pronto = lint e typecheck sem erro na sua área, build passando na sua cópia e fluxos exercitados no navegador, conferindo que o dado persistiu após recarregar.
- Relatório final em até 25 linhas: pronto, o que testou e resultado, mudanças na base, pendências reais.
