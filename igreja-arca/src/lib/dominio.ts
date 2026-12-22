/**
 * Vocabulário do domínio: papéis, categorias, status e seus rótulos em português.
 * Pode ser importado tanto no servidor quanto no navegador.
 */

export const PAPEIS = ["visitante", "membro", "voluntario", "lider", "admin"] as const;
export type Papel = (typeof PAPEIS)[number];
export const ROTULO_PAPEL: Record<Papel, string> = {
  visitante: "Visitante",
  membro: "Membro",
  voluntario: "Voluntário",
  lider: "Líder",
  admin: "Administrador",
};
export function nivel(papel: Papel | null | undefined): number {
  return papel ? PAPEIS.indexOf(papel) : -1;
}
/** Verdadeiro quando `papel` é igual ou superior a `minimo`. */
export function temPapel(papel: Papel | null | undefined, minimo: Papel): boolean {
  return nivel(papel) >= nivel(minimo);
}

export const CATEGORIAS_TESTEMUNHO = ["novo_comeco", "cura", "familia_restaurada", "provisao", "libertacao", "batismo", "resposta_oracao"] as const;
export type CategoriaTestemunho = (typeof CATEGORIAS_TESTEMUNHO)[number];
export const ROTULO_CATEGORIA_TESTEMUNHO: Record<CategoriaTestemunho, string> = {
  novo_comeco: "Novo começo",
  cura: "Cura",
  familia_restaurada: "Família restaurada",
  provisao: "Provisão",
  libertacao: "Libertação",
  batismo: "Batismo",
  resposta_oracao: "Resposta de oração",
};

export const STATUS_MODERACAO = ["pendente", "aprovado", "recusado"] as const;
export type StatusModeracao = (typeof STATUS_MODERACAO)[number];
export const ROTULO_STATUS_MODERACAO: Record<StatusModeracao, string> = {
  pendente: "Aguardando aprovação",
  aprovado: "Publicado",
  recusado: "Não publicado",
};

export const CATEGORIAS_AVISO = ["aviso", "evento", "santa_ceia", "batismo", "mulheres", "homens", "acao_social", "jovens"] as const;
export type CategoriaAviso = (typeof CATEGORIAS_AVISO)[number];
export const ROTULO_CATEGORIA_AVISO: Record<CategoriaAviso, string> = {
  aviso: "Aviso",
  evento: "Evento",
  santa_ceia: "Santa Ceia",
  batismo: "Batismo",
  mulheres: "Encontro de Mulheres",
  homens: "Encontro de Homens",
  acao_social: "Ação Social",
  jovens: "Jovens",
};
/** Categorias que aparecem na seção de comunhão da página de Oração. */
export const CATEGORIAS_COMUNHAO: CategoriaAviso[] = ["santa_ceia", "mulheres", "homens"];

export const STATUS_PEDIDO = ["ativo", "respondido", "arquivado"] as const;
export type StatusPedido = (typeof STATUS_PEDIDO)[number];
export const FILTROS_PEDIDO = ["recentes", "urgentes", "respondidos"] as const;
export type FiltroPedido = (typeof FILTROS_PEDIDO)[number];
export const ROTULO_FILTRO_PEDIDO: Record<FiltroPedido, string> = {
  recentes: "Recentes",
  urgentes: "Urgentes",
  respondidos: "Deus respondeu",
};

export const STATUS_CANDIDATURA = ["recebida", "em_conversa", "aprovada", "nao_agora"] as const;
export type StatusCandidatura = (typeof STATUS_CANDIDATURA)[number];
export const ROTULO_STATUS_CANDIDATURA: Record<StatusCandidatura, string> = {
  recebida: "Recebida",
  em_conversa: "Em conversa",
  aprovada: "Aprovada",
  nao_agora: "Não neste momento",
};

export const STATUS_ESCALA = ["pendente", "confirmada", "recusada"] as const;
export type StatusEscala = (typeof STATUS_ESCALA)[number];
export const ROTULO_STATUS_ESCALA: Record<StatusEscala, string> = {
  pendente: "Aguardando confirmação",
  confirmada: "Confirmada",
  recusada: "Não vai poder",
};

export const TIPOS_SOLICITACAO = ["batismo", "membresia", "decisao", "conversa"] as const;
export type TipoSolicitacao = (typeof TIPOS_SOLICITACAO)[number];
export const ROTULO_TIPO_SOLICITACAO: Record<TipoSolicitacao, string> = {
  batismo: "Quero me batizar",
  membresia: "Quero fazer parte da Igreja Arca",
  decisao: "Aceitei Jesus / quero me reconciliar",
  conversa: "Quero conversar com um pastor",
};
export const STATUS_SOLICITACAO = ["novo", "em_conversa", "concluido"] as const;
export type StatusSolicitacao = (typeof STATUS_SOLICITACAO)[number];
export const ROTULO_STATUS_SOLICITACAO: Record<StatusSolicitacao, string> = {
  novo: "Novo",
  em_conversa: "Em conversa",
  concluido: "Concluído",
};

export const PASSOS_TRILHA = ["primeiro_culto", "conversa_pastoral", "batismo", "ministerio", "servir"] as const;
export type PassoTrilha = (typeof PASSOS_TRILHA)[number];
export const INFO_PASSO_TRILHA: Record<PassoTrilha, { titulo: string; texto: string; link: string; chamada: string }> = {
  primeiro_culto: {
    titulo: "Vir a um culto",
    texto: "O primeiro passo é simples: venha como você está. Tem um lugar guardado pra você.",
    link: "/cultos",
    chamada: "Confirmar presença",
  },
  conversa_pastoral: {
    titulo: "Conversar com um pastor",
    texto: "Um café, uma conversa sem pressa. A gente quer conhecer a sua história.",
    link: "/batismo#conversa",
    chamada: "Pedir uma conversa",
  },
  batismo: {
    titulo: "Descer às águas",
    texto: "O batismo é a sua declaração pública de que pertence a Jesus. E a casa inteira celebra junto.",
    link: "/batismo#batizar",
    chamada: "Quero me batizar",
  },
  ministerio: {
    titulo: "Encontrar o seu lugar em um ministério",
    texto: "Cada pessoa da família tem um jeito de cuidar da casa. Descubra o seu.",
    link: "/servir",
    chamada: "Conhecer os ministérios",
  },
  servir: {
    titulo: "Servir em um culto",
    texto: "Servir é pertencer. Quando você entra na escala, a casa passa a ser sua também.",
    link: "/servir#escala",
    chamada: "Ver minha escala",
  },
};

export const COMO_CONHECEU = [
  "Um amigo ou familiar me convidou",
  "Instagram",
  "Passei em frente",
  "Pesquisei na internet",
  "Já frequento a Arca",
  "Outro",
] as const;

export const TIPOS_NOTIFICACAO = [
  "aviso",
  "culto",
  "testemunho",
  "oracao",
  "servir",
  "escala",
  "pastoral",
  "conta",
  "moderacao",
] as const;
export type TipoNotificacao = (typeof TIPOS_NOTIFICACAO)[number];

/** Nome curto para saudações: "Maria Clara de Souza" → "Maria". */
export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? "";
}

export function iniciais(nome: string): string {
  const partes = nome.replace(/\([^)]*\)/g, " ").trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "A";
  const primeira = partes[0]?.[0] ?? "";
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? "") : "";
  return (primeira + ultima).toUpperCase();
}

/** Resultado padrão de toda ação de servidor chamada pelas telas. */
export type Resultado<T = undefined> =
  | { ok: true; dados: T; mensagem?: string }
  | { ok: false; erro: string; codigo: CodigoErro; campos?: Record<string, string> };

export type CodigoErro = "nao_autenticado" | "sem_permissao" | "invalido" | "nao_encontrado" | "conflito" | "limite" | "interno";
