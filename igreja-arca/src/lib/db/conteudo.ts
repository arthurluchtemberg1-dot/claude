/**
 * Conteúdo inicial do app.
 * - CULTOS e MINISTERIOS: a base real da casa (editável no painel).
 * - *_EXEMPLO: ficção escrita para demonstração, gravada com `exemplo = true` e removível
 *   em um toque no painel. Nenhuma história aqui é de uma pessoa real.
 */
import type { CategoriaAviso, CategoriaTestemunho, Papel, StatusCandidatura, StatusSolicitacao, TipoSolicitacao } from "@/lib/dominio";

export const CULTOS = [
  {
    id: "homens",
    nome: "Culto dos Homens",
    diaSemana: 2,
    hora: "05:30",
    duracaoMin: 60,
    resumo: "Antes do dia clarear, homens de joelhos e coração aberto.",
    descricao:
      "A cidade ainda dorme quando a gente se encontra. É um culto curto, de oração, Palavra e conversa sincera entre homens que querem começar o dia no lugar certo. Dá tempo de ir direto para o trabalho depois.",
    paraQuem: "Homens de todas as idades. Pai e filho, amigo e vizinho, quem crê há anos e quem só está curioso.",
    fotoChave: "joelhos",
  },
  {
    id: "quinta",
    nome: "Culto da Quinta",
    diaSemana: 4,
    hora: "20:00",
    duracaoMin: 105,
    resumo: "Um respiro no meio da semana, para seguir em frente com fé.",
    descricao:
      "A semana pesa, e a gente sabe. Na quinta a casa abre para louvar, orar uns pelos outros e ouvir a Palavra com calma. Pode vir com a roupa do trabalho: o que importa é você chegar.",
    paraQuem: "Quem precisa de fôlego, de oração ou de um abraço antes do fim de semana.",
    fotoChave: "maosOracao",
  },
  {
    id: "domingo-manha",
    nome: "Culto da Manhã",
    diaSemana: 0,
    hora: "10:00",
    duracaoMin: 105,
    resumo: "Domingo em família, com a casa cheia de vozes e de crianças.",
    descricao:
      "É a manhã em que várias gerações se sentam lado a lado. Louvor, Palavra e tempo de se conhecer depois do culto. As crianças têm um espaço preparado com carinho enquanto os adultos acompanham a mensagem.",
    paraQuem: "Famílias, avós, crianças e quem vai conhecer a Arca pela primeira vez.",
    fotoChave: "familia",
  },
  {
    id: "domingo-noite",
    nome: "Culto da Noite",
    diaSemana: 0,
    hora: "20:00",
    duracaoMin: 105,
    resumo: "Mãos levantadas, coração aberto, sem pressa de ir embora.",
    descricao:
      "A gente encerra o domingo adorando juntos. É uma noite de louvor forte, Palavra e oração por quem precisa. Se você passou o dia pensando em vir, venha. Ainda dá tempo.",
    paraQuem: "Todo mundo. Venha só, venha com alguém, venha como você está.",
    fotoChave: "hero",
  },
];

export const MINISTERIOS = [
  {
    id: "acolhimento",
    nome: "Acolhimento e Recepção",
    resumo: "O primeiro sorriso que alguém encontra quando chega em casa.",
    oQueFaz: "Recebe cada pessoa na porta, ajuda quem está perdido, senta ao lado de quem veio só e guarda o nome de quem chegou pela primeira vez.",
    quandoServe: "Em todos os cultos, a partir de meia hora antes.",
    perfil: "Gente atenta, que gosta de conversar e percebe quando alguém está sem jeito num canto.",
    vagasTexto: "Aberto para novos voluntários",
    fotoChave: "comunhao",
    icone: "door-open",
    naEscala: true,
  },
  {
    id: "louvor",
    nome: "Louvor",
    resumo: "Vozes e instrumentos que conduzem a casa em adoração.",
    oQueFaz: "Prepara as músicas da semana, ensaia e conduz a igreja a cantar junto. Aqui não tem palco para aparecer: tem gente adorando com gente.",
    quandoServe: "Nos cultos de quinta e domingo, com ensaio durante a semana.",
    perfil: "Quem canta ou toca, aceita correção com humildade e leva a sério tanto o ensaio quanto a oração.",
    vagasTexto: "Aberto para conversa e audição",
    fotoChave: "louvor",
    icone: "music",
    naEscala: true,
  },
  {
    id: "midia",
    nome: "Mídia",
    resumo: "Foto, vídeo e projeção para a mensagem ir mais longe.",
    oQueFaz: "Projeta as letras e os textos, registra os cultos em foto e vídeo e cuida das redes da Arca.",
    quandoServe: "Nos cultos de quinta e domingo.",
    perfil: "Quem gosta de câmera, computador ou edição. E quem nunca mexeu, mas quer aprender.",
    vagasTexto: "Aberto, inclusive para iniciantes",
    fotoChave: "voz",
    icone: "camera",
    naEscala: true,
  },
  {
    id: "kids",
    nome: "Kids",
    resumo: "As crianças da casa aprendendo sobre Jesus do jeito delas.",
    oQueFaz: "Cuida das crianças durante o culto com histórias da Bíblia, música, brincadeira e muita paciência.",
    quandoServe: "Nos cultos de domingo.",
    perfil: "Quem ama criança, é responsável e topa passar por uma conversa com a liderança antes de começar.",
    vagasTexto: "Aberto, após conversa com a liderança",
    fotoChave: "familia",
    icone: "baby",
    naEscala: true,
  },
  {
    id: "intercessao",
    nome: "Intercessão",
    resumo: "Quem sustenta a casa em oração, muitas vezes sem ninguém ver.",
    oQueFaz: "Ora pelos cultos, pela liderança e pelos pedidos da família, inclusive os reservados, que são guardados em sigilo.",
    quandoServe: "Antes dos cultos e ao longo da semana.",
    perfil: "Quem tem vida de oração e sabe guardar o que ouve.",
    vagasTexto: "Aberto, após conversa com a liderança",
    fotoChave: "maosOracao",
    icone: "heart-handshake",
    naEscala: true,
  },
  {
    id: "eventos",
    nome: "Organização e Eventos",
    resumo: "Os bastidores de cada encontro que a gente vive junto.",
    oQueFaz: "Planeja encontros, batismos e a Santa Ceia: da lista de compras à última cadeira guardada.",
    quandoServe: "Conforme o calendário da casa.",
    perfil: "Gente que gosta de lista, de prazo e de ver tudo no lugar.",
    vagasTexto: "Aberto para novos voluntários",
    fotoChave: "igreja",
    icone: "calendar-check",
    naEscala: false,
  },
  {
    id: "acao-social",
    nome: "Ação Social",
    resumo: "O amor da casa atravessando a porta e chegando na rua.",
    oQueFaz: "Arrecada, organiza e entrega ajuda a famílias que estão passando aperto, sempre com escuta e respeito.",
    quandoServe: "Em ações marcadas ao longo do mês.",
    perfil: "Quem não consegue ver alguém precisando e ficar parado.",
    vagasTexto: "Aberto para novos voluntários",
    fotoChave: "alegria",
    icone: "hand-heart",
    naEscala: false,
  },
  {
    id: "preparacao",
    nome: "Preparação da Casa",
    resumo: "A casa limpa, arrumada e cheirosa antes de todo mundo chegar.",
    oQueFaz: "Arruma as cadeiras, limpa os ambientes, prepara a água e deixa tudo pronto para receber a família.",
    quandoServe: "Antes e depois dos cultos.",
    perfil: "Quem demonstra amor com as mãos e não precisa de plateia.",
    vagasTexto: "Aberto para novos voluntários",
    fotoChave: "joelhos",
    icone: "house",
    naEscala: true,
  },
];

// ====================== Daqui para baixo, tudo é fictício ======================

export interface PessoaExemplo {
  id: string;
  nome: string;
  papel: Papel;
  batizado: boolean;
  diasAtras: number;
  ministerios: string[];
  presencas: { culto: string; acompanhantes: number; criancas: number }[];
}
export const PESSOAS_EXEMPLO: PessoaExemplo[] = [
  { id: "ex-1", nome: "Lúcia (exemplo)", papel: "voluntario", batizado: true, diasAtras: 40, ministerios: ["acolhimento"], presencas: [{ culto: "domingo-manha", acompanhantes: 2, criancas: 1 }, { culto: "quinta", acompanhantes: 0, criancas: 0 }] },
  { id: "ex-2", nome: "Davi (exemplo)", papel: "voluntario", batizado: true, diasAtras: 33, ministerios: ["louvor"], presencas: [{ culto: "homens", acompanhantes: 1, criancas: 0 }, { culto: "domingo-noite", acompanhantes: 0, criancas: 0 }] },
  { id: "ex-3", nome: "Teresa (exemplo)", papel: "voluntario", batizado: true, diasAtras: 28, ministerios: ["intercessao"], presencas: [{ culto: "quinta", acompanhantes: 1, criancas: 0 }, { culto: "domingo-noite", acompanhantes: 1, criancas: 0 }] },
  { id: "ex-4", nome: "Caio (exemplo)", papel: "membro", batizado: false, diasAtras: 12, ministerios: [], presencas: [{ culto: "homens", acompanhantes: 0, criancas: 0 }, { culto: "domingo-manha", acompanhantes: 3, criancas: 2 }] },
  { id: "ex-5", nome: "Beatriz (exemplo)", papel: "visitante", batizado: false, diasAtras: 3, ministerios: [], presencas: [{ culto: "domingo-noite", acompanhantes: 1, criancas: 0 }, { culto: "quinta", acompanhantes: 0, criancas: 0 }] },
];

export interface AvisoExemplo {
  id: string;
  titulo: string;
  texto: string;
  categoria: CategoriaAviso;
  imagemChave: string;
  fixado?: boolean;
  evento?: { diaSemana: number; minimoDias: number; hora: string; fim: string };
}
export const AVISOS_EXEMPLO: AvisoExemplo[] = [
  {
    id: "ex-aviso-casa-digital",
    titulo: "A Arca agora cabe no seu bolso",
    texto:
      "Este aplicativo é a nossa casa durante a semana. Por aqui você confirma presença nos cultos, pede oração, conta o que Deus tem feito e descobre onde pode servir.\n\nInstale no celular, mostre para quem está do seu lado no culto e ajude os mais velhos da família a entrar também. Ninguém fica de fora.",
    categoria: "aviso",
    imagemChave: "igreja",
    fixado: true,
  },
  {
    id: "ex-aviso-santa-ceia",
    titulo: "Santa Ceia: tem lugar para você à mesa",
    texto:
      "Vamos parar, lembrar da cruz e repartir o pão como família. É um dos momentos mais bonitos da nossa vida juntos.\n\nSe você tem dúvidas sobre participar, procure alguém da liderança antes do culto. A gente conversa com carinho e sem pressa.",
    categoria: "santa_ceia",
    imagemChave: "comunhao",
    evento: { diaSemana: 0, minimoDias: 5, hora: "20:00", fim: "21:45" },
  },
  {
    id: "ex-aviso-mulheres",
    titulo: "Tarde das mulheres: café, Palavra e boa conversa",
    texto:
      "Uma tarde inteira para respirar. Vamos louvar, ouvir a Palavra e sentar à mesa sem olhar para o relógio.\n\nTraga uma amiga, a sua mãe, a vizinha que anda precisando de companhia. Se puder, traga também um prato para dividir.",
    categoria: "mulheres",
    imagemChave: "louvor",
    evento: { diaSemana: 6, minimoDias: 9, hora: "16:00", fim: "18:30" },
  },
  {
    id: "ex-aviso-homens",
    titulo: "Depois da madrugada, café entre irmãos",
    texto:
      "Nesta terça, quem puder fica um pouco mais depois do Culto dos Homens. Pão quente, café forte e espaço para falar de vida, trabalho, casamento e fé.\n\nChame aquele amigo que você sabe que está carregando peso sozinho.",
    categoria: "homens",
    imagemChave: "joelhos",
    evento: { diaSemana: 2, minimoDias: 7, hora: "06:30", fim: "07:30" },
  },
  {
    id: "ex-aviso-batismo",
    titulo: "Próximo batismo: a família inteira na festa",
    texto:
      "Vem aí mais um dia de descer às águas e declarar diante de todos: eu pertenço a Jesus.\n\nSe esse é o seu próximo passo, faça o pedido na página de Batismo e vamos conversar antes. Se você já foi batizado, venha celebrar com quem está começando.",
    categoria: "batismo",
    imagemChave: "familia",
    evento: { diaSemana: 0, minimoDias: 28, hora: "10:00", fim: "12:30" },
  },
  {
    id: "ex-aviso-acao-social",
    titulo: "Sábado de separar e entregar alimentos",
    texto:
      "Vamos montar cestas juntos e levar para famílias que estão passando aperto. Arroz, feijão, óleo e leite são o que mais faz falta.\n\nSe não puder vir, deixe a sua doação na recepção em qualquer culto.",
    categoria: "acao_social",
    imagemChave: "alegria",
    evento: { diaSemana: 6, minimoDias: 16, hora: "09:00", fim: "12:00" },
  },
  {
    id: "ex-aviso-jovens",
    titulo: "Noite dos jovens: violão, perguntas e pizza",
    texto:
      "Um sábado à noite para cantar, rir e fazer aquelas perguntas sobre fé que a gente nem sempre tem coragem de fazer.\n\nNão precisa ser da igreja para vir. Traga alguém.",
    categoria: "jovens",
    imagemChave: "voz",
    evento: { diaSemana: 6, minimoDias: 20, hora: "19:30", fim: "22:00" },
  },
];

export interface TestemunhoExemplo {
  id: string;
  nome: string;
  titulo: string;
  historia: string;
  categoria: CategoriaTestemunho;
  versiculo: string;
  versiculoRef: string;
  anonimo?: boolean;
  destaque?: boolean;
  pendente?: boolean;
}
export const TESTEMUNHOS_EXEMPLO: TestemunhoExemplo[] = [
  {
    id: "ex-testemunho-ultima-fileira",
    nome: "Renata",
    titulo: "Sentei na última fileira para poder fugir",
    historia:
      "Fazia onze anos que eu não entrava numa igreja. Minha irmã insistiu tanto que eu fui, mas fui do meu jeito: cheguei atrasada, sentei na última fileira, perto da porta, com a chave do carro na mão.\n\nNo meio do louvor, uma senhora que eu nunca tinha visto sentou do meu lado. Não perguntou nada. Só dividiu comigo um lencinho, porque eu já estava chorando e nem tinha percebido.\n\nQuando acabou, ela me disse: \"Domingo eu guardo esse lugar pra você\". E guardou. No outro domingo também.\n\nHoje sou eu que fico de olho em quem senta lá atrás com a chave na mão. Eu sei o que aquela chave quer dizer. E sei o que um lugar guardado pode fazer.",
    categoria: "novo_comeco",
    versiculo: "Vocês já não são estrangeiros nem visitantes: são da família de Deus. (paráfrase)",
    versiculoRef: "Efésios 2.19",
    destaque: true,
  },
  {
    id: "ex-testemunho-mesa-posta",
    nome: "Marcos",
    titulo: "Voltamos a jantar na mesma mesa",
    historia:
      "Meu filho e eu ficamos quase dois anos trocando só o necessário. \"Oi\", \"tchau\", \"deixei dinheiro na geladeira\". Morávamos na mesma casa e éramos dois estranhos.\n\nNuma terça de madrugada, no culto dos homens, alguém orou pelos pais que não sabiam mais pedir perdão. Aquilo me acertou em cheio. Fui trabalhar com um nó na garganta.\n\nNaquela noite bati na porta do quarto dele e disse: \"Eu errei com você. Me perdoa?\". Ele ficou quieto um tempão. Depois perguntou se tinha janta.\n\nFoi a melhor macarronada queimada da minha vida. Não resolveu tudo de uma vez, mas a mesa voltou a ter dois pratos. Agora, terça de madrugada, somos nós dois no carro.",
    categoria: "familia_restaurada",
    versiculo: "Ele fará com que o coração dos pais volte para os filhos, e o dos filhos para os pais. (paráfrase)",
    versiculoRef: "Malaquias 4.6",
  },
  {
    id: "ex-testemunho-aguas",
    nome: "Joana",
    titulo: "Com 67 anos, desci às águas",
    historia:
      "Eu sempre achei que já tinha passado da idade. Batismo, pra mim, era coisa de gente nova, com a vida pela frente.\n\nAí a minha neta de oito anos me perguntou: \"Vó, a senhora não vai entrar na água com Jesus?\". Eu fiquei sem resposta. Passei a semana sem resposta.\n\nNo dia, minhas pernas tremiam, e não era de frio. Quando levantei da água, a primeira coisa que ouvi foi a gritaria da minha família. Minha neta pulava como se fosse gol.\n\nSe você está achando que é tarde, eu te digo com a autoridade dos meus cabelos brancos: não é. Eu comecei de novo aos 67.",
    categoria: "batismo",
    versiculo: "Quem está unido a Cristo é uma nova pessoa. (paráfrase)",
    versiculoRef: "2 Coríntios 5.17",
  },
  {
    id: "ex-testemunho-geladeira",
    nome: "",
    titulo: "A semana em que a geladeira ficou vazia",
    historia:
      "Vou contar sem o meu nome porque ainda me dá vergonha, mas eu preciso contar.\n\nMeu marido perdeu o emprego em março. Em maio, a geladeira tinha água, meio limão e um pote de margarina. Eu não falei pra ninguém. Na igreja, sorria e dizia que estava tudo bem.\n\nNa quinta, na hora da oração, a moça ao meu lado segurou a minha mão e disse: \"Não sei por quê, mas acho que você precisa de ajuda e não vai pedir\". Desabei.\n\nNo sábado tinha compra na minha porta. E um bilhete: \"Família é pra isso\". Duas semanas depois ele começou num serviço novo. Aprendi que Deus manda provisão, sim, e muitas vezes ela vem pelas mãos de alguém que teve coragem de perguntar.",
    categoria: "provisao",
    versiculo: "O Senhor é quem cuida de mim como um pastor; nada vai me faltar. (paráfrase)",
    versiculoRef: "Salmos 23.1",
    anonimo: true,
  },
  {
    id: "ex-testemunho-corredor",
    nome: "Elias",
    titulo: "Oramos no corredor do hospital",
    historia:
      "Minha esposa ia operar às sete da manhã. Às cinco e meia eu estava no corredor, sozinho, andando de um lado para o outro. O celular tocou: era o pessoal do culto dos homens, no viva-voz. \"A gente está orando agora. Fica com a gente aí.\"\n\nEu encostei na parede e fiquei. Uns vinte minutos de telefone, homem chorando dos dois lados.\n\nA cirurgia correu bem. Vieram meses de tratamento, com médico, remédio e muita paciência, e a cada exame a família perguntava antes de a gente contar. Este mês ela recebeu alta.\n\nAgradeço a Deus pela cura e pelos médicos. E agradeço porque, naquele corredor, eu não estava sozinho.",
    categoria: "cura",
    versiculo: "Orem uns pelos outros para serem curados. (paráfrase)",
    versiculoRef: "Tiago 5.16",
  },
  {
    id: "ex-testemunho-domingo-sobrio",
    nome: "",
    titulo: "Meu primeiro domingo inteiro sóbrio",
    historia:
      "Eu bebia escondido. Garrafa atrás da máquina de lavar, bala de menta no bolso, desculpa na ponta da língua. Todo mundo sabia, menos eu.\n\nCheguei na Arca num domingo à noite depois de uma briga feia em casa. Não lembro da pregação. Lembro que alguém ficou comigo depois que apagaram metade das luzes e me perguntou: \"O que você quer que Jesus faça por você?\". Falei a verdade pela primeira vez.\n\nNão foi mágica. Procurei tratamento, frequento um grupo de apoio, tenho gente da igreja que me liga na sexta à noite, que é a hora ruim. Já tive recaída e já tive braço pra me levantar.\n\nHoje faz sete meses. Minha filha voltou a me pedir para buscá-la na escola. Quem já perdeu isso sabe o tamanho da liberdade de que eu estou falando.",
    categoria: "libertacao",
    versiculo: "Se o Filho libertar vocês, vocês serão livres de verdade. (paráfrase)",
    versiculoRef: "João 8.36",
    anonimo: true,
  },
  {
    id: "ex-testemunho-caderno",
    nome: "Priscila",
    titulo: "O caderno de pedidos da minha mãe",
    historia:
      "Minha mãe anota pedidos de oração num caderno de espiral. Quando mudei para longe, brava com Deus e com o mundo, ela escreveu na primeira linha: \"Que a Pri volte a cantar\".\n\nEu não sabia disso. Só soube seis anos depois, quando voltei para passar o Natal e fui ao culto com ela por educação. No segundo louvor, me peguei cantando. Alto. Olhei para o lado e ela estava com o caderno aberto, riscando uma linha.\n\nEla riscou a linha sem me dizer nada. Só me mostrou em casa, com a data do lado.\n\nSe você está orando por alguém há muito tempo, não arranque a página. Seis anos couberam numa linha.",
    categoria: "resposta_oracao",
    versiculo: "Peçam e vocês receberão; procurem e encontrarão. (paráfrase)",
    versiculoRef: "Mateus 7.7",
  },
  {
    id: "ex-testemunho-mudanca",
    nome: "Wellington",
    titulo: "Cheguei na cidade sem conhecer ninguém",
    historia:
      "Vim por causa do trabalho. Nas primeiras semanas, a única pessoa que falava meu nome era o moço da padaria.\n\nAchei a Arca pelo Instagram e mandei mensagem perguntando se podia ir de bermuda, porque minhas roupas ainda estavam na mudança. Responderam: \"Pode vir até de pijama\". Fui de bermuda.\n\nNaquele domingo me convidaram para almoçar. Almoço simples, mesa apertada, criança correndo. Fiquei até escurecer.\n\nHoje ajudo a arrumar as cadeiras antes do culto. Parece pouca coisa, mas toda vez que coloco uma cadeira a mais eu penso: essa aqui é para quem ainda não conhece ninguém.",
    categoria: "novo_comeco",
    versiculo: "Deus faz o solitário morar em família. (paráfrase)",
    versiculoRef: "Salmos 68.6",
  },
  {
    id: "ex-testemunho-alianca",
    nome: "Sandra e Adriano",
    titulo: "A aliança voltou para o dedo",
    historia:
      "A gente já tinha dividido até os talheres. Oito meses separados, advogado marcado, e as crianças passando fim de semana de mala na mão.\n\nCombinamos de levar os dois à igreja juntos, só por eles. Sentamos com um banco vazio no meio. Na semana seguinte, o banco vazio virou uma cadeira. Depois, nada.\n\nTeve conversa com pastor, teve terapia, teve noite difícil e muito pedido de desculpa atrasado. Ninguém passou a mão na nossa cabeça, mas também ninguém desistiu de nós.\n\nNo nosso aniversário de casamento, o Adriano tirou a aliança da carteira. Ela tinha ficado ali o tempo todo. O caçula perguntou se agora podia guardar a mala. Pôde.",
    categoria: "familia_restaurada",
    versiculo: "O amor tudo sofre, tudo crê, tudo espera, tudo suporta. (paráfrase)",
    versiculoRef: "1 Coríntios 13.7",
  },
  {
    id: "ex-testemunho-pendente",
    nome: "Nathália",
    titulo: "Passei no concurso que eu já tinha desistido de fazer",
    historia:
      "Eu tinha reprovado três vezes e guardado as apostilas no alto do armário, onde não dava pra ver. Pedi oração mais para desabafar do que por fé.\n\nUma irmã da igreja, professora aposentada, leu o pedido e me ofereceu ajuda com redação toda quarta-feira. De graça. Durante sete meses.\n\nSaiu o resultado ontem. Liguei para ela antes de ligar para a minha mãe. Espero que ela não fique brava por eu contar isso aqui.",
    categoria: "provisao",
    versiculo: "",
    versiculoRef: "",
    pendente: true,
  },
];

export interface PedidoExemplo {
  id: string;
  autor: string;
  texto: string;
  diasAtras: number;
  oraram: string[];
  privado?: boolean;
  anonimo?: boolean;
  urgente?: boolean;
  resposta?: string;
}
export const PEDIDOS_EXEMPLO: PedidoExemplo[] = [
  { id: "ex-pedido-cirurgia", autor: "ex-1", texto: "Meu irmão opera o coração amanhã cedo. Orem pela equipe médica, por ele e pela nossa mãe, que não dorme há dois dias.", diasAtras: 0, oraram: ["ex-2", "ex-3", "ex-4"], urgente: true },
  { id: "ex-pedido-emprego", autor: "ex-4", texto: "Estou há cinco meses procurando trabalho. Tenho uma entrevista na sexta. Peço oração por essa porta e por paz em casa enquanto ela não abre.", diasAtras: 2, oraram: ["ex-1", "ex-3"] },
  { id: "ex-pedido-recomeco", autor: "ex-5", texto: "Faz pouco tempo que voltei a orar e ainda me sinto sem jeito. Peçam a Deus que eu não desista desta vez.", diasAtras: 3, oraram: ["ex-1", "ex-2", "ex-3"], anonimo: true },
  { id: "ex-pedido-filha", autor: "membro", texto: "Minha filha começa numa escola nova e está com medo de não fazer amigos. Orem pelo coraçãozinho dela, e pelo meu também.", diasAtras: 4, oraram: ["ex-1"] },
  { id: "ex-pedido-pai", autor: "ex-3", texto: "Meu pai não fala comigo há três anos. Não peço que ele peça desculpa. Peço uma ligação.", diasAtras: 21, oraram: ["ex-1", "ex-2"], resposta: "Ele ligou no domingo à tarde. Conversamos sobre futebol durante quarenta minutos. Foi a conversa mais bonita da minha vida." },
  { id: "ex-pedido-reservado", autor: "ex-2", texto: "Peço oração pelo meu casamento. Estamos passando por uma fase muito difícil e eu gostaria de conversar com alguém da liderança.", diasAtras: 1, oraram: ["ex-3"], privado: true },
];

export const COMENTARIOS_EXEMPLO: { id: string; pedido: string; autor: string; texto: string; horasAtras: number; pendente?: boolean }[] = [
  { id: "ex-coment-1", pedido: "ex-pedido-cirurgia", autor: "ex-3", texto: "Coloquei o nome do seu irmão na minha oração da madrugada. Vai dar notícia pra gente?", horasAtras: 1 },
  { id: "ex-coment-2", pedido: "ex-pedido-emprego", autor: "ex-2", texto: "Já passei por isso, irmão. Sexta às oito vou estar orando por você.", horasAtras: 20 },
  { id: "ex-coment-3", pedido: "ex-pedido-recomeco", autor: "ex-1", texto: "Sem jeito também vale. Que bom que você voltou.", horasAtras: 30 },
  { id: "ex-coment-4", pedido: "ex-pedido-filha", autor: "ex-4", texto: "Meus meninos passaram por isso este ano. No fim da primeira semana já tinha convite de aniversário!", horasAtras: 5, pendente: true },
];

export const CANDIDATURAS_EXEMPLO: { id: string; pessoa: string; ministerio: string; disponibilidade: string[]; motivo: string; experiencia: string; status: StatusCandidatura; diasAtras: number }[] = [
  { id: "ex-candidatura-1", pessoa: "ex-4", ministerio: "midia", disponibilidade: ["domingo-manha", "domingo-noite"], motivo: "Cheguei há pouco e quero ajudar em alguma coisa. Gosto de fotografia e aprendo rápido.", experiencia: "Já fotografei aniversários da família.", status: "recebida", diasAtras: 2 },
  { id: "ex-candidatura-2", pessoa: "demo-membro", ministerio: "acolhimento", disponibilidade: ["domingo-manha"], motivo: "Fui muito bem recebido quando cheguei e quero fazer o mesmo por outras pessoas.", experiencia: "", status: "em_conversa", diasAtras: 5 },
];

export const SOLICITACOES_EXEMPLO: { id: string; pessoa: string; tipo: TipoSolicitacao; mensagem: string; melhorHorario: string; status: StatusSolicitacao; diasAtras: number }[] = [
  { id: "ex-solicitacao-1", pessoa: "ex-4", tipo: "batismo", mensagem: "Quero me batizar com a minha esposa. Ainda temos algumas perguntas.", melhorHorario: "Depois das 19h", status: "novo", diasAtras: 1 },
  { id: "ex-solicitacao-2", pessoa: "ex-5", tipo: "conversa", mensagem: "Estou voltando para a igreja depois de muito tempo e queria conversar com alguém.", melhorHorario: "Sábado de manhã", status: "em_conversa", diasAtras: 3 },
  { id: "ex-solicitacao-3", pessoa: "ex-5", tipo: "membresia", mensagem: "Quero fazer parte de verdade. Como funciona?", melhorHorario: "Qualquer dia à noite", status: "novo", diasAtras: 2 },
];

export const TAREFAS_EXEMPLO: { id: string; titulo: string; detalhe: string; ministerio: string }[] = [
  { id: "ex-tarefa-1", titulo: "Conferir pão e suco para a Santa Ceia", detalhe: "Contar também os copinhos.", ministerio: "eventos" },
  { id: "ex-tarefa-2", titulo: "Ligar para quem veio pela primeira vez no domingo", detalhe: "Só para agradecer e saber se precisam de algo.", ministerio: "acolhimento" },
  { id: "ex-tarefa-3", titulo: "Testar o projetor antes do culto de quinta", detalhe: "", ministerio: "midia" },
];
