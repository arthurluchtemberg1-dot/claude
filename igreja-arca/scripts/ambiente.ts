import fs from "node:fs";
import path from "node:path";

/** Carrega .env.local e .env (nesta ordem de prioridade), sem sobrescrever o que já veio do terminal. */
for (const nome of [".env.local", ".env"]) {
  const arquivo = path.join(process.cwd(), nome);
  if (fs.existsSync(arquivo)) process.loadEnvFile(arquivo);
}

/** Onde o comando vai mexer, sem mostrar usuário nem senha do banco. */
export function descreverBanco(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return "banco embutido (pasta .data)";
  try {
    const u = new URL(url);
    return `PostgreSQL ${u.hostname}${u.pathname}`;
  } catch {
    return "PostgreSQL";
  }
}

export function rodar(fn: () => Promise<void>): void {
  fn().then(
    () => process.exit(0),
    (e) => {
      console.error(e instanceof Error ? e.message : e);
      process.exit(1);
    },
  );
}
