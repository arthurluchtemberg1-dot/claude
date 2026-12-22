"use client";

import type { ReactNode } from "react";
import { ProvedorConfirmacao } from "@/components/ui/Confirmacao";
import { ProvedorToast } from "@/components/ui/Toast";
import { ProvedorFonte } from "./Fonte";

export function Provedores({ fonteMaior, children }: { fonteMaior: boolean; children: ReactNode }) {
  return (
    <ProvedorFonte maior={fonteMaior}>
      <ProvedorToast>
        <ProvedorConfirmacao>{children}</ProvedorConfirmacao>
      </ProvedorToast>
    </ProvedorFonte>
  );
}
