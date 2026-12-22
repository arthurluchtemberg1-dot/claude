import type { ReactNode } from "react";
import { EditarCulto, FormularioContatos, FormularioEndereco, FormularioTextos, RemoverExemplos } from "@/components/admin/Configuracoes";
import { Area, CabecalhoAdmin } from "@/components/admin/Pecas";
import { contarExemplos, SUFIXO_DEMO } from "@/server/admin";
import { obterConfig, urlComoChegar } from "@/server/config";
import { listarCultos } from "@/server/cultos";
import { exigirPapelNaPagina } from "@/server/sessao";

export const metadata = { title: "Configurações da casa" };

function Parte({ id, titulo, texto, children }: { id: string; titulo: string; texto: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="grid scroll-mt-20 gap-x-14 gap-y-6 border-t border-linha py-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:py-14">
      <div>
        <h2 id={`${id}-t`} className="text-secao text-marrom">
          {titulo}
        </h2>
        <p className="mt-2 max-w-[44ch] text-suave">{texto}</p>
      </div>
      <div className="max-w-2xl">{children}</div>
    </section>
  );
}

export default async function ConfiguracoesDaCasa() {
  const eu = await exigirPapelNaPagina("admin", "/admin/configuracoes");
  const [cfg, cultos, n] = await Promise.all([obterConfig(), listarCultos({ incluirInativos: true }), contarExemplos(eu)]);
  const souDemo = eu.email.endsWith(SUFIXO_DEMO);
  const temExemplo = n.total > 0 || n.contasDemo > (souDemo ? 1 : 0);
  return (
    <Area>
      <CabecalhoAdmin titulo="Configurações da casa" texto="O que você salvar aqui muda na hora para todo mundo que usa o app." />
      <Parte id="endereco" titulo="Endereço" texto={cfg.endereco ? "É para cá que o app leva quem toca em \"Como chegar\"." : "Ainda não foi preenchido. Sem ele, quem quer visitar não sabe para onde ir."}>
        <FormularioEndereco key={JSON.stringify([cfg.endereco, cfg.enderecoComplemento, cfg.linkMapa])} cfg={cfg} mapa={urlComoChegar(cfg)} />
      </Parte>
      <Parte id="cultos" titulo="Dias e horários" texto="Mudou o horário? Quem já confirmou presença recebe um aviso.">
        <ul>
          {cultos.map((c) => (
            <EditarCulto key={c.id} culto={c} />
          ))}
        </ul>
      </Parte>
      <Parte id="contatos" titulo="Contatos" texto="Por onde as pessoas encontram e chamam a igreja.">
        <FormularioContatos key={JSON.stringify([cfg.whatsapp, cfg.instagram, cfg.instagramPastor, cfg.emailContato])} cfg={cfg} />
      </Parte>
      <Parte id="boas-vindas" titulo="Boas-vindas" texto="As palavras que recebem quem abre a porta.">
        <FormularioTextos key={JSON.stringify([cfg.textoBoasVindas, cfg.fraseDaCasa])} cfg={cfg} />
      </Parte>
      <Parte id="exemplos" titulo="Conteúdo de exemplo" texto="Histórias, avisos e pessoas inventadas para mostrar como o app funciona. Todos levam a marca de exemplo.">
        {temExemplo ? <RemoverExemplos n={n} souDemo={souDemo} /> : <p className="text-guia">Tudo o que está no app é da família Arca. Nada de exemplo por aqui.</p>}
        {souDemo && <p className="mt-5 max-w-[56ch] text-[0.9375rem] text-suave">Você está na conta de demonstração, com senha pública. Crie a sua conta, promova-a a administrador em Pessoas e depois apague esta.</p>}
      </Parte>
    </Area>
  );
}
