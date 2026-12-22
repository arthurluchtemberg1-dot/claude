import type { ReactNode } from "react";
import { SessaoServidor } from "@/components/sessao/SessaoServidor";

export default function LayoutConta({ children }: { children: ReactNode }) {
  return <SessaoServidor>{children}</SessaoServidor>;
}
