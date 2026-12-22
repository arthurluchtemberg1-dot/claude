import { BookHeart, CalendarCheck, ClipboardList, Droplets, HandHeart, HeartHandshake, ListChecks, Megaphone, Network, Settings, Sun, UsersRound, type LucideIcon } from "lucide-react";

/** Quantas coisas esperam por alguém em cada seção, pelo endereço dela (ex.: "/admin/testemunhos"). */
export type Pendencias = Record<string, number>;

export interface SecaoAdmin {
  href: string;
  rotulo: string;
  /** Nome curto na barra do celular. */
  curto?: string;
  texto: string;
  icone: LucideIcon;
}

const HOJE: SecaoAdmin = { href: "/admin", rotulo: "Hoje", texto: "O que precisa de você agora", icone: Sun };
const AVISOS: SecaoAdmin = { href: "/admin/avisos", rotulo: "Avisos e eventos", curto: "Avisos", texto: "Publicar recados e encontros", icone: Megaphone };
const PRESENCAS: SecaoAdmin = { href: "/admin/presencas", rotulo: "Presenças", texto: "Quem vem em cada culto", icone: CalendarCheck };
const PESSOAS: SecaoAdmin = { href: "/admin/usuarios", rotulo: "Pessoas", texto: "Cadastros, papéis e senhas", icone: UsersRound };

export const GRUPOS: { titulo: string; itens: SecaoAdmin[] }[] = [
  { titulo: "", itens: [HOJE] },
  {
    titulo: "O que a casa lê",
    itens: [
      AVISOS,
      { href: "/admin/testemunhos", rotulo: "Testemunhos", texto: "Ler, aprovar e destacar", icone: BookHeart },
      { href: "/admin/oracao", rotulo: "Oração", texto: "Pedidos e palavras de apoio", icone: HandHeart },
    ],
  },
  {
    titulo: "Os cultos",
    itens: [
      PRESENCAS,
      { href: "/admin/escalas", rotulo: "Escalas", texto: "Quem serve em cada culto", icone: ClipboardList },
      { href: "/admin/tarefas", rotulo: "Tarefas da semana", texto: "O que falta arrumar", icone: ListChecks },
    ],
  },
  {
    titulo: "As pessoas",
    itens: [
      PESSOAS,
      { href: "/admin/solicitacoes", rotulo: "Batismo e conversas", texto: "Quem quer dar um passo de fé", icone: Droplets },
      { href: "/admin/voluntarios", rotulo: "Voluntários", texto: "Quem quer servir", icone: HeartHandshake },
    ],
  },
  {
    titulo: "A casa",
    itens: [
      { href: "/admin/ministerios", rotulo: "Ministérios", texto: "Equipes, líderes e textos", icone: Network },
      { href: "/admin/configuracoes", rotulo: "Configurações", texto: "Endereço, horários e contatos", icone: Settings },
    ],
  },
];
export const NA_BARRA: SecaoAdmin[] = [HOJE, PRESENCAS, AVISOS, PESSOAS];

export function secaoAtiva(caminho: string, href: string): boolean {
  return href === "/admin" ? caminho === "/admin" : caminho === href || caminho.startsWith(`${href}/`);
}
