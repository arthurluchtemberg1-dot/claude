import { BookHeart, CalendarCheck, ClipboardList, Droplets, HandHeart, HeartHandshake, ListChecks, Megaphone, Network, Settings, Sun, UsersRound, type LucideIcon } from "lucide-react";

/** Quantos itens esperam por alguém em cada seção. */
export interface Pendencias {
  testemunhos: number;
  comentarios: number;
  candidaturas: number;
  solicitacoes: number;
  senhas: number;
}

export interface SecaoAdmin {
  href: string;
  rotulo: string;
  /** Nome curto na barra do celular. */
  curto?: string;
  texto: string;
  icone: LucideIcon;
  conta?: (p: Pendencias) => number;
}

const HOJE: SecaoAdmin = { href: "/admin", rotulo: "Hoje", texto: "O que precisa de você agora", icone: Sun };
const AVISOS: SecaoAdmin = { href: "/admin/avisos", rotulo: "Avisos e eventos", curto: "Avisos", texto: "Publicar recados e encontros", icone: Megaphone };
const PRESENCAS: SecaoAdmin = { href: "/admin/presencas", rotulo: "Presenças", texto: "Quem vem em cada culto", icone: CalendarCheck };
const PESSOAS: SecaoAdmin = { href: "/admin/usuarios", rotulo: "Pessoas", texto: "Cadastros, papéis e senhas", icone: UsersRound, conta: (p) => p.senhas };

export const GRUPOS: { titulo: string; itens: SecaoAdmin[] }[] = [
  { titulo: "", itens: [HOJE] },
  {
    titulo: "O que a casa lê",
    itens: [
      AVISOS,
      { href: "/admin/testemunhos", rotulo: "Testemunhos", texto: "Ler, aprovar e destacar", icone: BookHeart, conta: (p) => p.testemunhos },
      { href: "/admin/oracao", rotulo: "Oração", texto: "Pedidos e palavras de apoio", icone: HandHeart, conta: (p) => p.comentarios },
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
      { href: "/admin/solicitacoes", rotulo: "Batismo e conversas", texto: "Quem quer dar um passo de fé", icone: Droplets, conta: (p) => p.solicitacoes },
      { href: "/admin/voluntarios", rotulo: "Voluntários", texto: "Quem quer servir", icone: HeartHandshake, conta: (p) => p.candidaturas },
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
