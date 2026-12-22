# Recursos visuais

Scripts que geram as fotos, a logo, os ícones e o vídeo. O app não depende deles para rodar: os arquivos prontos já estão em `public/`.

Preparo (Python 3 e ffmpeg):

    pip install pillow numpy scipy fonttools brotli cairosvg opencv-python-headless

Para o `marca.py`, baixe também a Montserrat estática fora do projeto (o app usa a versão variável) e aponte a pasta:

    npm install --prefix /tmp/fontes @fontsource/montserrat
    export FONTES_MONTSERRAT=/tmp/fontes/node_modules/@fontsource/montserrat/files

## Trocar uma foto
1. Deixe todas as fotos (verticais, 1080x1920) em uma pasta, com os nomes `01-hero-adoracao-bracos-abertos.jpg` até `09-alegria-adoracao.jpg`.
2. Rode `python3 scripts/recursos/fotos.py PASTA`. Calor, tinta, claridade e saturação de cada foto ficam em `FOTOS`, no início do arquivo. O tratamento é só de cor e exposição, na imagem inteira.
3. Em `src/lib/fotos.ts`, ajuste o texto alternativo e a posição do corte.
4. Se trocou a foto 01, rode também `marca.py` (imagem de compartilhamento). Se trocou uma foto usada no vídeo, rode `video.py`.

## Trocar o vídeo
Quando tiver a gravação do culto, substitua `public/video/10-video-hero-culto-15s.mp4` (720x960, celular: rostos e braços na metade de cima, porque o texto entra por baixo) e `10-video-hero-culto-15s-desktop.mp4` (horizontal, com desfoque, porque no computador ele é só o ambiente), mantendo os nomes. Exemplo para o do celular (para o de computador, use 1280:720 e acrescente `,gblur=sigma=9`):

    ffmpeg -i culto.mp4 -t 15 -an -vf "scale=720:960:force_original_aspect_ratio=increase,crop=720:960,format=yuv420p" -c:v libx264 -crf 27 -preset slow -map_metadata -1 -movflags +faststart 10-video-hero-culto-15s.mp4
    ffmpeg -i 10-video-hero-culto-15s.mp4 -frames:v 1 -q:v 3 10-video-hero-poster.jpg
    ffmpeg -i 10-video-hero-culto-15s.mp4 -frames:v 1 -quality 80 10-video-hero-poster.webp

Os pôsteres ficam em `public/img`. O vídeo atual foi montado com as fotos por `video.py`, porque a gravação não foi recebida.

## Trocar a logo
- Com o arquivo vetorial original: substitua os SVGs em `public/icons` e os caminhos em `src/components/marca/caminhos.ts`, e gere os PNGs a partir dele.
- Para retocar o desenho atual: edite os pontos em `logo-ajuste.json` (x, y, espessura) e rode `python3 scripts/recursos/marca.py`. Ele refaz SVGs, componentes, ícones e a imagem de compartilhamento.
- `logo_ajustar.py referencia.jpg fonte.woff2` reajusta os pontos a uma imagem de referência e sobrescreve o `logo-ajuste.json`, inclusive os retoques manuais.
