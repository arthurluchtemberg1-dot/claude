"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui/cx";
import { estaEm, type ItemNav } from "./navegacao";

export function ItemMenu({ item, onClick }: { item: ItemNav; onClick?: () => void }) {
  const ativo = estaEm(usePathname(), item.href);
  return (
    <Link href={item.href} onClick={onClick} aria-current={ativo ? "page" : undefined} className={cx("flex min-h-12 items-center gap-3.5 rounded-campo px-3 py-2 transition-colors", ativo ? "bg-bege" : "hover:bg-areia/25")}>
      <item.icone aria-hidden className="size-6 shrink-0 text-marrom" strokeWidth={1.7} />
      <span className="min-w-0">
        <span className="block font-semibold leading-snug">{item.rotulo}</span>
        {item.texto && <span className="block text-[0.9375rem] leading-snug text-suave">{item.texto}</span>}
      </span>
    </Link>
  );
}
