"use client";

import { formatarTelefone } from "@/components/conta/telefone";
import { CampoTexto, type CampoTextoProps } from "@/components/ui/Campo";

/** Telefone com DDD, formatado enquanto a pessoa digita. */
export function CampoTelefone({ rotulo = "WhatsApp ou telefone", nome = "telefone", defaultValue, ...resto }: Partial<CampoTextoProps>) {
  return (
    <CampoTexto
      rotulo={rotulo}
      nome={nome}
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      placeholder="(11) 91234-5678"
      required
      defaultValue={formatarTelefone(String(defaultValue ?? ""))}
      onChange={(e) => {
        const campo = e.currentTarget;
        // Só formata quando a pessoa digita no fim, para o cursor não pular.
        if (campo.selectionStart === campo.value.length) campo.value = formatarTelefone(campo.value);
      }}
      {...resto}
    />
  );
}
