export const EVENTO = "arca:instalacao";
export const CHAVE = "arca_instalado";

/**
 * Roda antes de tudo (em <LayoutRaiz>): o navegador pode avisar que dá para instalar
 * antes de o React acordar, e esse aviso só vem uma vez.
 */
export const SCRIPT_CAPTURA = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__arcaInstalar=e;try{localStorage.removeItem("${CHAVE}")}catch(_){}dispatchEvent(new Event("${EVENTO}"))});addEventListener("appinstalled",function(){window.__arcaInstalar=null;try{localStorage.setItem("${CHAVE}","1")}catch(_){}dispatchEvent(new Event("${EVENTO}"))});`;
