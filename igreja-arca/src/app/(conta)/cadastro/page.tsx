import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EscolhaConta } from "@/components/conta/EscolhaConta";
import { FormularioCadastro } from "@/components/conta/FormularioCadastro";
import { MolduraConta } from "@/components/conta/MolduraConta";
import { textoDoMotivo } from "@/components/conta/motivos";
import { Manuscrita } from "@/components/ui/Texto";
import { caminhoSeguro } from "@/lib/caminho";
import { dataSP } from "@/lib/tempo";
import { listarMinisterios } from "@/server/servir";
import { atorAtual } from "@/server/sessao";

export const metadata: Metadata = { title: "Criar minha conta", description: "Faça parte da família Arca. O cadastro é simples e leva uns dois minutos." };

type Busca = Promise<Record<string, string | string[] | undefined>>;
const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function PaginaCadastro({ searchParams }: { searchParams: Busca }) {
  const p = await searchParams;
  // Sem origem, quem acaba de chegar vai para a própria conta, onde está o próximo passo.
  const destino = caminhoSeguro(um(p.voltar), "/perfil");
  if (await atorAtual()) redirect(destino);
  const motivo = um(p.motivo);
  const ministerios = (await listarMinisterios()).map((m) => ({ valor: m.id, rotulo: m.nome }));

  return (
    <MolduraConta
      foto="familia"
      titulo={
        <>
          Tem um lugar pra você nesta <Manuscrita>família</Manuscrita>
        </>
      }
      texto={textoDoMotivo(motivo) ? "Conte quem você é e a gente te leva de volta para onde estava." : "Só o essencial agora. O resto a gente conhece caminhando junto."}
      antes={<EscolhaConta atual="/cadastro" voltar={um(p.voltar) ? destino : null} motivo={motivo} />}
    >
      <FormularioCadastro destino={destino} ministerios={ministerios} hoje={dataSP(new Date())} />
    </MolduraConta>
  );
}
