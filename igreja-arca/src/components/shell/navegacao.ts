import { BookHeart, CalendarCheck, CircleUserRound, Droplets, HandHeart, HeartHandshake, House, KeyRound, Megaphone, Network, Smartphone, Sprout, type LucideIcon } from "lucide-react";

export interface ItemNav {
  href: string;
  rotulo: string;
  icone: LucideIcon;
  /** Frase curta, usada no menu "Mais". */
  texto?: string;
}

/** Os cinco da barra inferior. */
export const PRINCIPAIS: ItemNav[] = [
  { href: "/", rotulo: "Início", icone: House },
  { href: "/cultos", rotulo: "Cultos", icone: CalendarCheck },
  { href: "/testemunhos", rotulo: "Testemunhos", icone: BookHeart },
  { href: "/oracao", rotulo: "Oração", icone: HandHeart },
  { href: "/avisos", rotulo: "Avisos", icone: Megaphone },
];

export const CAMINHADA: ItemNav[] = [
  { href: "/servir", rotulo: "Servir", icone: HeartHandshake, texto: "Encontre o seu lugar na casa" },
  { href: "/batismo", rotulo: "Batismo & Família", icone: Droplets, texto: "Seus próximos passos de fé" },
];

export const CASA: ItemNav[] = [
  { href: "/organizacao", rotulo: "Organização", icone: Network, texto: "Ministérios, calendário e escalas" },
  { href: "/primeira-vez", rotulo: "Primeira vez na Arca", icone: Sprout, texto: "O que esperar quando chegar" },
  { href: "/instalar", rotulo: "Instale o app", icone: Smartphone, texto: "A Arca na tela do seu celular" },
];

export const PERFIL: ItemNav = { href: "/perfil", rotulo: "Minha conta", icone: CircleUserRound };
export const ADMIN: ItemNav = { href: "/admin", rotulo: "Painel da liderança", icone: KeyRound, texto: "Só administradores" };

export function estaEm(caminho: string, href: string): boolean {
  return href === "/" ? caminho === "/" : caminho === href || caminho.startsWith(`${href}/`);
}
