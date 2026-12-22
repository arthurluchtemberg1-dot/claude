import { ChevronRight, EyeOff, Plus } from "lucide-react";
import Link from "next/link";
import { Area, CabecalhoAdmin } from "@/components/admin/Pecas";
import { plural } from "@/components/admin/whatsapp";
import { LinkBotao } from "@/components/ui/Botao";
import { Foto } from "@/components/ui/Foto";
import { fotos, type NomeFoto } from "@/lib/fotos";
import { exigirPapelNaPagina } from "@/server/sessao";
import { listarEquipe, listarMinisterios } from "@/server/servir";

export const metadata = { title: "Ministérios no painel" };

export default async function Ministerios() {
  const eu = await exigirPapelNaPagina("admin", "/admin/ministerios");
  const ministerios = await listarMinisterios({ incluirInativos: true });
  const lista = await Promise.all(ministerios.map(async (m) => ({ m, equipe: (await listarEquipe(eu, m.id)).length })));
  return (
    <Area>
      <CabecalhoAdmin
        titulo="Ministérios"
        texto="Conte quem lidera, o que cada equipe faz e quem faz parte dela."
        acao={
          <LinkBotao href="/admin/ministerios/novo" icone={Plus}>
            Criar ministério
          </LinkBotao>
        }
      />
      <ul className="grid gap-x-12 md:grid-cols-2">
        {lista.map(({ m, equipe }) => (
          <li key={m.id} className="border-t border-linha">
            <Link href={`/admin/ministerios/${m.id}`} className="group -mx-3 flex h-full items-center gap-4 rounded-campo px-3 py-4 transition-colors hover:bg-bege/50">
              <span className="arco-caixa w-16 shrink-0">
                <span className="arco relative block aspect-[4/5] overflow-hidden bg-bege [--pe-do-arco:0.6rem]">{m.fotoChave && <Foto foto={fotos[m.fotoChave as NomeFoto] ?? fotos.igreja} tamanhos="4rem" decorativa />}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-cartao text-marrom">{m.nome}</span>
                <span className="block text-[0.9375rem] leading-snug">{m.liderNome}</span>
                <span className="mt-0.5 block text-[0.9375rem] leading-snug text-suave">
                  {equipe === 0 ? "Ninguém na equipe" : plural(equipe, "pessoa na equipe", "pessoas na equipe")}
                  {!m.vagasAbertas && ", vagas fechadas"}
                </span>
                {!m.ativo && (
                  <span className="mt-1 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-alerta">
                    <EyeOff aria-hidden className="size-4" /> Escondido do app
                  </span>
                )}
              </span>
              <ChevronRight aria-hidden className="size-5 shrink-0 text-marrom transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </Area>
  );
}
