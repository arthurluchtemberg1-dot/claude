import { Esqueleto, EsqueletoTexto } from "@/components/ui/Esqueleto";

export default function Carregando() {
  return (
    <main className="recipiente max-w-xl! py-24">
      <p role="status" className="sr-only">
        Abrindo a porta...
      </p>
      <Esqueleto className="h-11 w-4/5" />
      <EsqueletoTexto linhas={2} className="mt-5" />
      <Esqueleto className="mt-10 h-13 w-full" />
      <Esqueleto className="mt-5 h-13 w-full" />
      <Esqueleto className="mt-7 h-14 w-full rounded-full" />
    </main>
  );
}
