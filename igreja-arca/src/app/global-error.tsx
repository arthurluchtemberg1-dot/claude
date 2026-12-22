"use client";

import "./globals.css";

export default function ErroRaiz({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pt-BR">
      <body>
        <title>Algo não saiu como esperado | Igreja Arca</title>
        <main className="recipiente flex min-h-dvh flex-col items-start justify-center py-16">
          {/* eslint-disable-next-line @next/next/no-img-element -- tela de emergência, sem depender de mais nada */}
          <img src="/icons/logo-escura.svg" alt="Igreja Arca" width={140} height={120} />
          <h1 className="mt-8 max-w-xl text-titulo text-marrom">O app tropeçou na entrada</h1>
          <p className="mt-4 max-w-md text-guia text-suave">Foi do nosso lado. Tente de novo em instantes, por favor.</p>
          <button type="button" onClick={() => retry()} className="mt-8 min-h-12 rounded-full bg-marrom px-6 font-semibold text-creme">
            Tentar de novo
          </button>
        </main>
      </body>
    </html>
  );
}
