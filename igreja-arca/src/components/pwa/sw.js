/* Service worker da Igreja Arca. Servido em /sw.js por src/app/sw.js/route.ts, que troca as marcas __VERSAO__ e __TELAS__.
 *
 * O que ele guarda:
 *  - arquivos do app: /_next/static, /icons, /img e o manifest;
 *  - telas PÚBLICAS visitadas, sempre em uma cópia anônima: a página é pedida de novo sem cookies
 *    (credentials: "omit"), então nada de quem está logado pode entrar aqui.
 * O que ele nunca guarda: /api/, ações do servidor (POST), respostas RSC, /perfil, /notificacoes, /admin e telas de conta.
 */
const VERSAO = "__VERSAO__";
const TELAS = __TELAS__.map(([padrao, item]) => ({ padrao: new RegExp(padrao), item }));
const PREFIXO = "arca-";
const ARQUIVOS = `${PREFIXO}arquivos-${VERSAO}`;
const PAGINAS = `${PREFIXO}paginas-${VERSAO}`;
// As fotos de /img podem mudar sem mudar de nome: cada versão do app tem o seu cache e confere as guardadas ao instalar.
const FOTOS = `${PREFIXO}fotos-${VERSAO}`;
const SEM_INTERNET = "/offline";
const LIMITE_FOTOS = 70;
const LIMITE_PAGINAS = 40;

const ehArquivo = (c) => c.startsWith("/_next/static/") || c.startsWith("/icons/") || c === "/manifest.json" || c === "/favicon.ico";
const ehFoto = (c) => c.startsWith("/img/");
const ehPublica = (c) => TELAS.some((t) => t.padrao.test(c));
const exigeMarca = (c) => TELAS.some((t) => t.item && t.padrao.test(c));

async function guardarArquivo(caminho) {
  const url = new URL(caminho, self.location.origin);
  if (url.origin !== self.location.origin) return;
  const nome = ehArquivo(url.pathname) ? ARQUIVOS : ehFoto(url.pathname) ? FOTOS : null;
  if (!nome) return;
  const cache = await caches.open(nome);
  if (await cache.match(url.href)) return;
  const r = await fetch(url.href, { credentials: "omit" });
  if (r.status !== 200) return;
  // O CSS traz as fontes: elas vão junto.
  if (/\.css$/.test(url.pathname)) {
    const css = await r.clone().text();
    const fontes = [...css.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map((m) => new URL(m[1], url.href).pathname).filter((f) => !/cyrillic|vietnamese/.test(f));
    await Promise.allSettled(fontes.map(guardarArquivo));
  }
  await cache.put(url.href, r);
}

/** O menor tamanho de cada foto da tela que ainda não está aqui, para quem saiu antes de ela carregar. */
async function guardarFotosDe(html) {
  const semTamanho = (c) => c.replace(/(-\d+)?\.\w+$/, "");
  const tenho = new Set((await (await caches.open(FOTOS)).keys()).map((k) => semTamanho(new URL(k.url).pathname)));
  const faltam = new Set([...html.matchAll(/\/img\/[\w.-]+-480\.webp/g)].map((m) => m[0]).filter((c) => !tenho.has(semTamanho(c))));
  await Promise.allSettled([...faltam].map(guardarArquivo));
}

async function aparar(nome, limite) {
  const cache = await caches.open(nome);
  const chaves = await cache.keys();
  await Promise.all(chaves.slice(0, Math.max(0, chaves.length - limite)).map((k) => cache.delete(k)));
}

/** Uma mesma visita avisa por dois lados (o carregamento e a tela): só uma cópia é pedida. */
const emCurso = new Map();
function guardarPagina(caminho) {
  const outra = emCurso.get(caminho);
  if (outra) return outra;
  const esta = baixarPagina(caminho).finally(() => setTimeout(() => emCurso.delete(caminho), 3000));
  emCurso.set(caminho, esta);
  return esta;
}

/** Pede a página sem cookies e guarda a versão de visitante, com os arquivos que ela usa. */
async function baixarPagina(caminho) {
  if (caminho !== SEM_INTERNET && !ehPublica(caminho)) return;
  const r = await fetch(caminho, { credentials: "omit", cache: "no-store", headers: { Accept: "text/html" }, redirect: "manual" });
  const cache = await caches.open(PAGINAS);
  if (r.status === 404 || r.status === 410) return void (await cache.delete(caminho));
  if (r.status !== 200 || !(r.headers.get("content-type") || "").includes("text/html")) return;
  const html = await r.clone().text();
  // Conteúdo com id só fica se a própria página autorizar (MARCA_OFFLINE em rotas.ts). Assim, algo ainda
  // não publicado nunca é guardado.
  if (exigeMarca(caminho) && !/<meta name="arca-offline" content="guardar"/.test(html)) return void (await cache.delete(caminho));
  const usados = new Set([...html.matchAll(/\/_next\/static\/[\w./~%@-]+\.(?:js|css|woff2)/g)].map((m) => m[0]));
  await Promise.allSettled([...usados].map(guardarArquivo));
  await guardarFotosDe(html).catch(() => undefined);
  await cache.delete(caminho); // vai para o fim da fila
  await cache.put(caminho, r);
  await aparar(PAGINAS, LIMITE_PAGINAS);
}

/**
 * Leva as fotos guardadas para a versão nova, perguntando ao servidor se mudaram ("no-cache": quando não mudou, a
 * resposta é um 304 sem baixar nada). Sem resposta, vai a cópia antiga mesmo. Foto que não existe mais fica para trás.
 */
async function conferirFotos() {
  const novo = await caches.open(FOTOS);
  for (const nome of await caches.keys()) {
    if (!nome.startsWith(`${PREFIXO}fotos-`) || nome === FOTOS) continue;
    const antigo = await caches.open(nome);
    await Promise.allSettled(
      (await antigo.keys()).map(async (req) => {
        const r = await fetch(req.url, { credentials: "omit", cache: "no-cache" }).catch(() => null);
        if (r && r.status === 200) return novo.put(req.url, r);
        const copia = !r || r.status >= 500 ? await antigo.match(req) : null;
        if (copia) await novo.put(req.url, copia);
      }),
    );
  }
}

async function garantirCasca() {
  const cache = await caches.open(PAGINAS);
  if (!(await cache.match(SEM_INTERNET))) await guardarPagina(SEM_INTERNET);
  await Promise.allSettled(["/manifest.json", "/icons/icon-192.png", "/icons/favicon.svg"].map(guardarArquivo));
}

self.addEventListener("install", (e) => {
  e.waitUntil(
    (async () => {
      await guardarPagina(SEM_INTERNET);
      await garantirCasca();
      // Traz para a versão nova as telas que a pessoa já tinha visitado.
      const antigas = new Set(["/"]);
      for (const nome of await caches.keys()) {
        if (!nome.startsWith(`${PREFIXO}paginas-`) || nome === PAGINAS) continue;
        for (const req of await (await caches.open(nome)).keys()) antigas.add(new URL(req.url).pathname);
      }
      await Promise.allSettled([...antigas].map(guardarPagina));
      await conferirFotos().catch(() => undefined);
    })(),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      const atuais = new Set([ARQUIVOS, PAGINAS, FOTOS]);
      await Promise.all((await caches.keys()).filter((n) => n.startsWith(PREFIXO) && !atuais.has(n)).map((n) => caches.delete(n)));
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
      // Primeira visita: a tela aberta carregou antes de existir service worker.
      const abertas = await self.clients.matchAll({ type: "window" });
      await Promise.allSettled(abertas.map((c) => guardarPagina(new URL(c.url).pathname)));
    })(),
  );
});

self.addEventListener("message", (e) => {
  const m = e.data || {};
  if (m.tipo === "ATIVAR") self.skipWaiting();
  if (m.tipo === "LIMPAR_CACHES") {
    e.waitUntil(
      (async () => {
        await Promise.allSettled([...emCurso.values()]); // o que estava chegando não volta depois da limpeza
        emCurso.clear();
        await Promise.all((await caches.keys()).filter((n) => n.startsWith(PREFIXO)).map((n) => caches.delete(n)));
        // A tela também apaga os caches; depois disso, só a casca anônima volta, para o app abrir sem internet.
        await new Promise((r) => setTimeout(r, 1000));
        await Promise.allSettled([garantirCasca(), guardarPagina("/")]);
      })(),
    );
  }
  if (m.tipo === "VISITOU" && typeof m.caminho === "string") {
    const arquivos = Array.isArray(m.arquivos) ? m.arquivos.slice(0, 200) : [];
    e.waitUntil(
      (async () => {
        await Promise.allSettled([garantirCasca(), guardarPagina(m.caminho), ...arquivos.map((a) => guardarArquivo(String(a)))]);
        await aparar(FOTOS, LIMITE_FOTOS);
      })(),
    );
  }
});

async function abrirPagina(e, url, aoChegar) {
  try {
    const r = (await e.preloadResponse) || (await fetch(e.request));
    aoChegar(r.ok);
    return r;
  } catch {
    aoChegar(false);
    const cache = await caches.open(PAGINAS);
    const guardada = ehPublica(url.pathname) ? await cache.match(url.pathname) : null;
    return guardada || (await cache.match(SEM_INTERNET)) || new Response("<!doctype html><html lang=pt-BR><meta charset=utf-8><meta name=viewport content='width=device-width'><title>Sem internet | Igreja Arca</title><body style='font-family:Arial,sans-serif;background:#FAF6EF;color:#4A3222;padding:20vh 24px;text-align:center'><h1>A internet deu uma pausa</h1><p>Assim que ela voltar, a casa abre de novo.</p>", { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}

/** Arquivos com nome único, e fotos desta versão: do aparelho primeiro. */
async function doAparelho(req, nome) {
  const cache = await caches.open(nome);
  const guardado = await cache.match(req.url);
  if (guardado) return guardado;
  const r = await fetch(req);
  if (r.status === 200) cache.put(req.url, r.clone()).catch(() => undefined);
  return r;
}

/** Sem internet, uma foto que não foi guardada nesse tamanho pode existir em outro. */
async function foto(req, url) {
  try {
    return await doAparelho(req, FOTOS);
  } catch (erro) {
    const base = url.pathname.replace(/(-\d+)?\.\w+$/, "");
    for (const k of await (await caches.open(FOTOS)).keys()) {
      if (new URL(k.url).pathname.replace(/(-\d+)?\.\w+$/, "") === base) return (await caches.open(FOTOS)).match(k);
    }
    throw erro;
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (req.mode === "navigate") {
    // A cópia de visitante é pedida assim que a tela chega, sem esperar a página: quem passa rápido também a encontra depois.
    let aoChegar;
    const chegou = new Promise((ok) => (aoChegar = ok));
    e.waitUntil(chegou.then((ok) => (ok && ehPublica(url.pathname) ? guardarPagina(url.pathname).catch(() => undefined) : undefined)));
    return void e.respondWith(abrirPagina(e, url, aoChegar));
  }
  if (req.headers.has("RSC") || url.searchParams.has("_rsc")) return;
  if (url.pathname.startsWith("/_next/static/")) return void e.respondWith(doAparelho(req, ARQUIVOS));
  if (ehFoto(url.pathname)) return void e.respondWith(foto(req, url));
  // Ícones e manifest podem mudar sem mudar de nome: internet primeiro.
  if (ehArquivo(url.pathname)) return void e.respondWith(fetch(req).catch(async () => (await caches.match(req.url)) || Response.error()));
});
