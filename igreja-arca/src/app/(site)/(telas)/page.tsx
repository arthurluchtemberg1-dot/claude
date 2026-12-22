import type { Metadata } from "next";
import { AvisosRecentes } from "@/components/inicio/AvisosRecentes";
import { Atalhos } from "@/components/inicio/Atalhos";
import { Chegada } from "@/components/inicio/Chegada";
import { HeroCasa } from "@/components/inicio/HeroCasa";
import { PedidosRecentes } from "@/components/inicio/PedidosRecentes";
import { PrimeiraVezNaHome } from "@/components/inicio/PrimeiraVezNaHome";
import type { CultoDaSemana } from "@/components/inicio/ProximoNaHome";
import { Semana } from "@/components/inicio/Semana";
import { TestemunhoEmDestaque } from "@/components/inicio/TestemunhoEmDestaque";
import { VersiculoDoDia } from "@/components/inicio/VersiculoDoDia";
import { ConviteInstalar } from "@/components/instalar/ConviteInstalar";
import { paraTela } from "@/components/cultos/tipos";
import { primeiroNome } from "@/lib/dominio";
import { fotos, semRepetir, type NomeFoto } from "@/lib/fotos";
import { proximoEntre } from "@/lib/tempo";
import { listarAvisos } from "@/server/avisos";
import { obterConfig } from "@/server/config";
import { listarCultosComProxima } from "@/server/cultos";
import { listarPedidos } from "@/server/oracao";
import { meuProximoPasso } from "@/server/perfil";
import { atorAtual } from "@/server/sessao";
import { testemunhoEmDestaque } from "@/server/testemunhos";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** A porta da casa. Quem chega pela primeira vez e quem já é da família encontram ordens diferentes. */
export default async function Inicio() {
  const agora = new Date();
  const eu = await atorAtual();
  const [cfg, cultos, avisos, testemunho, pedidos, passo] = await Promise.all([
    obterConfig(),
    listarCultosComProxima(eu, agora),
    listarAvisos(eu, { semEncerrados: true, limite: 4 }),
    testemunhoEmDestaque(eu),
    listarPedidos(eu, { limite: 3 }),
    eu ? meuProximoPasso(eu) : null,
  ]);
  const semana: CultoDaSemana[] = cultos.map((c) => ({
    ...paraTela(c),
    foto: c.fotoChave in fotos ? (c.fotoChave as NomeFoto) : "igreja",
    presencas: c.minhaPresenca ? [{ data: c.minhaPresenca.data, acompanhantes: c.minhaPresenca.acompanhantes, criancas: c.minhaPresenca.criancas }] : [],
  }));

  const aviso = avisos[0];
  const doAviso = aviso && !aviso.fotoUrl && aviso.imagemChave in fotos ? [aviso.imagemChave as NomeFoto] : [];
  const doCulto = proximoEntre(semana, agora)?.culto.foto;
  const foto = semRepetir(["hero", ...(doCulto ? [doCulto] : []), ...doAviso], {
    oracao: ["joelhos", "maosOracao", "comunhao"],
    primeiraVez: ["comunhao", "familia", "igreja"],
    batizar: ["familia", "igreja", "alegria"],
    servir: ["louvor", "voz", "alegria"],
    familia: ["igreja", "familia", "alegria"],
    palavra: ["maosOracao", "voz", "alegria"],
  });

  const primeiraVez = <PrimeiraVezNaHome foto={foto.primeiraVez} duracoes={cultos.map((c) => c.duracaoMin)} destaque={!eu} />;
  const mural = <AvisosRecentes avisos={avisos} />;
  return (
    <>
      <HeroCasa frase={cfg.fraseDaCasa} cultos={semana} agora={agora} />
      <Chegada nome={eu ? primeiroNome(eu.nome) : null} boasVindas={cfg.textoBoasVindas} passo={passo} cultos={semana} agora={agora} />
      {!eu && primeiraVez}
      {semana.length > 0 && <Semana cultos={semana} agora={agora} />}
      {eu && mural}
      <VersiculoDoDia agora={agora} foto={foto.palavra} />
      <Atalhos fotos={[foto.oracao, foto.batizar, foto.servir, foto.familia]} />
      <TestemunhoEmDestaque testemunho={testemunho} />
      <PedidosRecentes pedidos={pedidos} agora={agora} />
      {!eu && mural}
      {eu && primeiraVez}
      <ConviteInstalar />
    </>
  );
}
