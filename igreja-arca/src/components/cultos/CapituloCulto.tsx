import { cx } from "@/components/ui/cx";
import { FotoArco } from "@/components/ui/Foto";
import { Recipiente } from "@/components/ui/Texto";
import { fotos, type NomeFoto } from "@/lib/fotos";
import { formatarHora, nomeDiaSemana } from "@/lib/tempo";
import type { Culto } from "@/server/cultos";
import { AgendaCulto } from "./AgendaCulto";
import { paraTela, type PresencaNaTela } from "./tipos";

export function textoDuracao(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} minutos`;
  const horas = `${h} ${h === 1 ? "hora" : "horas"}`;
  return m === 0 ? horas : `${horas} e ${m} minutos`;
}

const TONS = ["escuro", "creme", "bege", "escuro"] as const;

/** Um culto por "capítulo": o horário enorme, a foto em arco e a agenda. Os lados se alternam. */
export function CapituloCulto({ culto, indice, presencas, agora, confirmar }: { culto: Culto; indice: number; presencas: PresencaNaTela[]; agora: Date; confirmar?: string }) {
  const tom = TONS[indice % TONS.length];
  const escuro = tom === "escuro";
  const invertido = indice % 2 === 1;
  const foto = fotos[culto.fotoChave as NomeFoto] ?? fotos.igreja;
  return (
    <section id={culto.id} aria-labelledby={`${culto.id}-titulo`} className={cx("relative isolate overflow-hidden py-14 sm:py-20 lg:py-28", escuro && "tom-escuro bg-profundo", tom === "bege" && "bg-bege")}>
      <Recipiente>
        <div className={cx("grid gap-x-16 gap-y-8 md:items-center lg:gap-x-24", invertido ? "md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]" : "md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]")}>
          <div className={cx("ao-rolar", invertido && "md:order-2")}>
            <FotoArco foto={foto} proporcao="4/5" tamanhos="(min-width: 78rem) 27rem, (min-width: 48rem) 36vw, 70vw" classeCaixa={cx("w-[68%] md:w-full", invertido && "max-md:ml-auto")} />
          </div>
          <div className="min-w-0">
            <h2 id={`${culto.id}-titulo`} className={cx(!escuro && "text-marrom")}>
              <span className={cx("relative z-10 block text-[clamp(4.25rem,1.6rem+11vw,10.5rem)] font-extrabold leading-[0.84] tracking-[-0.075em] tabular-nums md:mt-0", escuro && "-mt-20")}>{formatarHora(culto.hora)}</span>
              <span className="mt-4 block text-secao">
                {nomeDiaSemana(culto.diaSemana)}, {culto.nome}
              </span>
            </h2>
            {culto.resumo && <p className="mt-4 max-w-[38ch] text-guia font-semibold">{culto.resumo}</p>}
            {culto.descricao && <p className={cx("mt-3 max-w-[60ch] whitespace-pre-line", tom === "bege" ? "text-marrom" : "text-suave")}>{culto.descricao}</p>}
            <dl className={cx("mt-6 grid gap-x-10 gap-y-4 border-t-[1.5px] pt-5 sm:grid-cols-[1.6fr_1fr]", tom === "bege" ? "border-areia" : "border-linha")}>
              {culto.paraQuem && (
                <div>
                  <dt className="font-semibold">Para quem é</dt>
                  <dd className={tom === "bege" ? "text-marrom" : "text-suave"}>{culto.paraQuem}</dd>
                </div>
              )}
              <div>
                <dt className="font-semibold">Quanto dura</dt>
                <dd className={tom === "bege" ? "text-marrom" : "text-suave"}>Mais ou menos {textoDuracao(culto.duracaoMin)}</dd>
              </div>
            </dl>
            <div className={cx("mt-7 rounded-cartao", tom === "creme" && "bg-branco p-5 shadow-suave sm:p-7", tom === "bege" && "bg-creme p-5 sm:p-7 [--c-suave:#68513f]", escuro && "bg-marrom/55 p-5 sm:p-7")}>
              <AgendaCulto culto={paraTela(culto)} presencas={presencas} agora={agora} confirmar={confirmar} escuro={escuro} />
            </div>
          </div>
        </div>
      </Recipiente>
    </section>
  );
}
