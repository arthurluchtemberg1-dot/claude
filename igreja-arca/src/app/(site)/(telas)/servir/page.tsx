import { CalendarHeart, HeartHandshake } from "lucide-react";
import type { ReactNode } from "react";
import { MinhaEscala } from "@/components/servir/MinhaEscala";
import { MinhasInscricoes } from "@/components/servir/MinhasInscricoes";
import { MuralMinisterios } from "@/components/servir/MuralMinisterios";
import { linkConta } from "@/components/conta/motivos";
import { CabecalhoPagina, EstadoVazio, LinkBotao, Manuscrita, Recipiente, Secao } from "@/components/ui";
import { listarMinisterios, minhasCandidaturas, minhasEquipes, minhasEscalas } from "@/server/servir";
import { atorAtual } from "@/server/sessao";

export const metadata = { title: "Servir", description: "Conheça os ministérios da Igreja Arca e encontre o seu lugar para servir." };

const CAMINHO = [
  ["Você escolhe", "Conheça os ministérios e conte por que quer servir e em quais dias pode."],
  ["A gente conversa", "Alguém da liderança te procura para te conhecer e tirar dúvidas."],
  ["Você entra na escala", "Com a inscrição aprovada, os seus cultos aparecem aqui para confirmar."],
] as const;

function Coluna({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <div id={id} className="min-w-0">
      <h2 className="mb-7 text-secao">{titulo}</h2>
      {children}
    </div>
  );
}

export default async function Pagina() {
  const agora = new Date();
  const eu = await atorAtual();
  const [ministerios, escalas, candidaturas, equipes] = await Promise.all([listarMinisterios(), eu ? minhasEscalas(eu) : [], eu ? minhasCandidaturas(eu) : [], eu ? minhasEquipes(eu) : []]);
  // A inscrição aprovada já virou equipe: só continua na lista enquanto a pessoa fizer parte dela.
  const inscricoes = candidaturas.filter((c) => c.status !== "aprovada" || equipes.some((e) => e.ministerioId === c.ministerioId));
  const participa = escalas.length + inscricoes.length + equipes.length > 0;

  return (
    <>
      <CabecalhoPagina
        forma="portal"
        foto="alegria"
        titulo={
          <>
            Servir é um jeito de <Manuscrita>pertencer</Manuscrita>
          </>
        }
        texto="Uma casa funciona porque alguém abriu a porta, afinou o violão, guardou um lugar e orou em silêncio. Cada pessoa cuida de um jeito. Vamos encontrar o seu."
        acoes={
          <>
            <LinkBotao href="#ministerios" tamanho="grande">
              Encontrar o meu lugar
            </LinkBotao>
            {participa && (
              <LinkBotao href={escalas.length + equipes.length ? "#escala" : "#minhas-inscricoes"} tamanho="grande" variante="contorno">
                {escalas.length + equipes.length ? "Ver a minha escala" : "Acompanhar a minha inscrição"}
              </LinkBotao>
            )}
          </>
        }
      />

      {participa && (
        <Secao tom="escuro" arco className="mt-6">
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
            <Coluna id="escala" titulo="Minha escala">
              {escalas.length ? (
                <MinhaEscala escalas={escalas} agora={agora} claro />
              ) : (
                <p className="max-w-[44ch] text-guia text-suave">
                  {equipes.length ? "Nenhuma escala marcada por enquanto. Quando a liderança te escalar, você recebe um aviso e confirma por aqui." : "As suas escalas aparecem aqui assim que a sua inscrição for aprovada."}
                </p>
              )}
              {equipes.length > 0 && <p className="mt-8 border-t border-linha pt-5 text-suave">Você faz parte de: {equipes.map((e) => e.ministerioNome).join(", ")}.</p>}
            </Coluna>
            <Coluna id="minhas-inscricoes" titulo="Minhas inscrições">
              {inscricoes.length ? <MinhasInscricoes candidaturas={inscricoes} /> : <p className="max-w-[44ch] text-guia text-suave">Você não tem nenhuma inscrição em aberto. Se outro ministério chamar a sua atenção, a porta está aberta.</p>}
            </Coluna>
          </div>
        </Secao>
      )}

      <Recipiente className="pt-14 sm:pt-20">
        <ol className="grid gap-9 border-y-[1.5px] border-areia py-10 md:grid-cols-3 md:gap-0 md:divide-x-[1.5px] md:divide-areia md:py-12">
          {CAMINHO.map(([titulo, texto], i) => (
            <li key={titulo} className="flex gap-5 md:block md:px-8 md:first:pl-0 md:last:pr-0">
              <span aria-hidden className="w-9 shrink-0 text-[3.25rem] font-extrabold leading-[0.8] tracking-[-0.06em] text-campo md:mb-5 md:block">
                {i + 1}
              </span>
              <div>
                <h2 className="text-cartao text-marrom">{titulo}</h2>
                <p className="mt-1.5 max-w-[36ch] text-suave">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </Recipiente>

      <Secao id="ministerios" titulo="Os ministérios da casa" texto="Toque em um deles para saber o que faz, quando serve e com quem combina.">
        {ministerios.length ? <MuralMinisterios ministerios={ministerios} /> : <EstadoVazio icone={HeartHandshake} titulo="Os ministérios estão sendo organizados" texto="Volte em breve. Se quiser ajudar desde já, fale com alguém da liderança no próximo culto." />}
      </Secao>

      {!participa && (
        <Secao id="escala" className="pt-0!">
          <span id="minhas-inscricoes" />
          {eu ? (
            <EstadoVazio icone={CalendarHeart} titulo="A sua escala começa com um sim" texto="Quando você entrar em um ministério, os cultos em que vai servir aparecem aqui para você confirmar." acao={<LinkBotao href="#ministerios">Escolher um ministério</LinkBotao>} />
          ) : (
            <EstadoVazio
              icone={CalendarHeart}
              titulo="Já serve com a gente?"
              texto="Entre na sua conta para ver a sua escala, confirmar presença e acompanhar a sua inscrição."
              acao={<LinkBotao href={linkConta("/entrar", "/servir#escala")}>Entrar e ver a minha escala</LinkBotao>}
            />
          )}
        </Secao>
      )}
    </>
  );
}
