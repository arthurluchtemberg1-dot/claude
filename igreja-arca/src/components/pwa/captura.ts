export const EVENTO = "arca:instalacao";
export const CHAVE = "arca_instalado";
/** Caminhos vistos nesta aba antes de o service worker assumir. RegistroPwa.tsx entrega a ele, só os públicos. */
export const CHAVE_VISITADAS = "arca_visitadas";

/**
 * Roda antes de tudo (em <LayoutRaiz>): o navegador pode avisar que dá para instalar
 * antes de o React acordar, e esse aviso só vem uma vez. Também anota a tela, para quem sai antes de ela ficar pronta.
 */
export const SCRIPT_CAPTURA = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__arcaInstalar=e;try{localStorage.removeItem("${CHAVE}")}catch(_){}dispatchEvent(new Event("${EVENTO}"))});addEventListener("appinstalled",function(){window.__arcaInstalar=null;try{localStorage.setItem("${CHAVE}","1")}catch(_){}dispatchEvent(new Event("${EVENTO}"))});try{var s=navigator.serviceWorker;if(s&&!s.controller){var v=JSON.parse(sessionStorage.getItem("${CHAVE_VISITADAS}")||"[]");v.push(location.pathname);sessionStorage.setItem("${CHAVE_VISITADAS}",JSON.stringify(v.slice(-40)))}}catch(_){}`;
