/**
 * Fonte única de todo o conteúdo comercial da proposta.
 * Comparação (desktop, tablet e mobile), resumo do plano, simulador e FAQ
 * leem daqui. Para mudar um preço ou uma entrega, mude só este arquivo.
 */

export type PlanoId = "basico" | "profissional" | "estrategico";

export interface Plano {
  id: PlanoId;
  nome: string;
  mensalidade: number;
  visitasSemana: number;
  artesMes: number;
  videosMes: number;
}

export const PLANOS: Plano[] = [
  { id: "basico", nome: "Básico", mensalidade: 3200, visitasSemana: 1, artesMes: 4, videosMes: 2 },
  { id: "profissional", nome: "Profissional", mensalidade: 4100, visitasSemana: 2, artesMes: 6, videosMes: 3 },
  { id: "estrategico", nome: "Estratégico", mensalidade: 5000, visitasSemana: 3, artesMes: 8, videosMes: 4 },
];

export const PLANO_IDS = PLANOS.map((p) => p.id);
export const isPlanoId = (v: unknown): v is PlanoId => typeof v === "string" && (PLANO_IDS as string[]).includes(v);
export const planoPorId = (id: PlanoId) => PLANOS.find((p) => p.id === id)!;

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
/** "R$ 3.200", com espaço normal (o Intl usa espaço fixo, que quebra a cópia em alguns apps). */
export const reais = (n: number) => brl.format(n).replace(/\u00a0/g, " ");
export const milhar = (n: number) => new Intl.NumberFormat("pt-BR").format(n);

/* ------------------------------------------------------------------ */
/* Comparação                                                          */
/* ------------------------------------------------------------------ */

/** Um valor numa célula: o destaque (ex. "Até 3") e o complemento menor (ex. "por semana"). */
export interface Valor {
  destaque: string;
  complemento?: string;
}

export interface LinhaComparacao {
  id: string;
  servico: string;
  /** Aparece no modo "Visão geral". */
  geral: boolean;
  valores: Record<PlanoId, Valor>;
  /** Texto do painel "Detalhes" dessa linha. */
  detalhe: string;
}

const porPlano = (f: (p: Plano) => Valor): Record<PlanoId, Valor> =>
  Object.fromEntries(PLANOS.map((p) => [p.id, f(p)])) as Record<PlanoId, Valor>;

const ate = (n: number, unidade: string): Valor => ({ destaque: `Até ${n}`, complemento: unidade });

export const COMPARACAO: LinhaComparacao[] = [
  {
    id: "mensalidade",
    servico: "Mensalidade",
    geral: true,
    valores: porPlano((p) => ({ destaque: reais(p.mensalidade), complemento: "por mês" })),
    detalhe: "Valor mensal fixo, pago mediante nota fiscal. Serviços adicionais e despesas externas são orçados à parte.",
  },
  {
    id: "visitas",
    servico: "Visitas presenciais",
    geral: true,
    valores: porPlano((p) => ate(p.visitasSemana, "por semana")),
    detalhe:
      "As visitas são agendadas conforme as atividades do período, sem dias ou horários fixos. Não são jornadas integrais e não acumulam de uma semana para outra. A duração de cada visita depende do que foi combinado.",
  },
  {
    id: "artes",
    servico: "Artes e design",
    geral: true,
    valores: porPlano((p) => ate(p.artesMes, "por mês")),
    detalhe: "Peças para redes sociais, campanhas digitais, apresentações e impressos. Até duas rodadas de ajustes por material. Entregas do mês não acumulam.",
  },
  {
    id: "videos",
    servico: "Vídeos curtos",
    geral: true,
    valores: porPlano((p) => ate(p.videosMes, "por mês")),
    detalhe: "Vídeos de até 90 segundos, de complexidade simples ou intermediária. Produções especiais são orçadas separadamente.",
  },
  {
    id: "fotos",
    servico: "Fotos e gravações",
    geral: false,
    valores: porPlano(() => ({ destaque: "Conforme visitas" })),
    detalhe: "Fotos e gravações acontecem durante as visitas presenciais do plano. Captações além disso entram como serviço adicional.",
  },
  {
    id: "planejamento",
    servico: "Planejamento de conteúdo",
    geral: true,
    valores: {
      basico: { destaque: "Básico" },
      profissional: { destaque: "Mensal" },
      estrategico: { destaque: "Mensal e campanhas" },
    },
    detalhe:
      "Organização das publicações conforme os empreendimentos em divulgação e as prioridades da equipe de marketing. No Estratégico, o planejamento também cobre as campanhas.",
  },
  {
    id: "comercial",
    servico: "Apoio ao time comercial",
    geral: true,
    valores: {
      basico: { destaque: "Materiais pontuais" },
      profissional: { destaque: "Materiais e reuniões" },
      estrategico: { destaque: "Materiais, reuniões e campanhas" },
    },
    detalhe: "Apresentações e materiais de venda em todos os planos. O Profissional acrescenta apoio em reuniões; o Estratégico, também em campanhas comerciais.",
  },
  {
    id: "relatorios",
    servico: "Relatórios de resultados",
    geral: true,
    valores: {
      basico: { destaque: "Simplificado" },
      profissional: { destaque: "Mensal" },
      estrategico: { destaque: "Mensal", complemento: "com recomendações" },
    },
    detalhe: "Acompanhamento dos indicadores de marketing com base nos dados que a Wizzer disponibilizar. No Estratégico, cada relatório traz recomendações.",
  },
  {
    id: "reunioes",
    servico: "Reuniões de planejamento",
    geral: false,
    valores: {
      basico: { destaque: "1", complemento: "por mês" },
      profissional: ate(2, "por mês"),
      estrategico: ate(2, "por mês"),
    },
    detalhe: "Reuniões para definir prioridades do mês com a equipe de marketing. Podem ser presenciais, dentro das visitas, ou remotas.",
  },
  {
    id: "ia",
    servico: "IA na produção",
    geral: false,
    valores: porPlano(() => ({ destaque: "Incluída" })),
    detalhe: "Uso de inteligência artificial como apoio na produção de conteúdo, em todos os planos.",
  },
  {
    id: "processos",
    servico: "Melhorias de processos",
    geral: false,
    valores: {
      basico: { destaque: "Sob orçamento" },
      profissional: { destaque: "Sugestões" },
      estrategico: { destaque: "Análise e propostas" },
    },
    detalhe: "Identificação de pontos do trabalho de marketing e vendas que podem ficar mais simples. No Básico, esse serviço é orçado à parte.",
  },
];

/** Linhas em que os três planos têm o mesmo valor (somem no modo "Mostrar diferenças"). */
export const linhaIgual = (l: LinhaComparacao) => {
  const vs = PLANOS.map((p) => `${l.valores[p.id].destaque}|${l.valores[p.id].complemento ?? ""}`);
  return vs.every((v) => v === vs[0]);
};

export const valorTexto = (v: Valor) => (v.complemento ? `${v.destaque} ${v.complemento}` : v.destaque);

/* ------------------------------------------------------------------ */
/* Limites de produção                                                 */
/* ------------------------------------------------------------------ */

export const LIMITES: string[] = [
  "Visitas mediante agendamento.",
  "Sem dias ou horários fixos de trabalho.",
  "Visitas não acumulam de uma semana para outra.",
  "Entregas mensais não acumulam de um mês para outro.",
  "Vídeos curtos de até 90 segundos.",
  "Produções de complexidade simples ou intermediária.",
  "Até duas rodadas de ajustes por material.",
  "Produções especiais são orçadas separadamente.",
  "As demandas seguem a ordem de prioridade do planejamento.",
];

export const LIMITE_VISITAS =
  "Uma visita não é uma jornada integral nem disponibilidade ilimitada. A duração de cada uma depende das atividades combinadas antes.";

/* ------------------------------------------------------------------ */
/* Serviços                                                            */
/* ------------------------------------------------------------------ */

export interface Servico {
  id: string;
  nome: string;
  resumo: string;
  detalhe: string;
  figura: string;
  desenho: string;
}

export const SERVICOS: Servico[] = [
  {
    id: "videos-fotos",
    nome: "Vídeos e fotos",
    resumo: "Captação e edição para redes sociais, campanhas e apresentação de imóveis.",
    detalhe: "Inclui o registro do andamento das obras. A captação acontece nas visitas presenciais; a edição, remotamente.",
    figura: "estudio",
    desenho: "Desenho de um estúdio: uma maquete sobre um pedestal, uma luz e uma câmera no tripé.",
  },
  {
    id: "artes",
    nome: "Artes e design",
    resumo: "Peças gráficas para redes sociais, campanhas digitais e apresentações.",
    detalhe: "Também cobre materiais impressos. A quantidade mensal varia de 4 a 8 peças, conforme o plano.",
    figura: "pranchas",
    desenho: "Desenho de pranchas de layout empilhadas, cada uma com uma composição diferente.",
  },
  {
    id: "planejamento",
    nome: "Planejamento de conteúdo",
    resumo: "Publicações e campanhas organizadas a partir dos empreendimentos em divulgação.",
    detalhe: "A ordem segue as prioridades da equipe de marketing da Wizzer, revistas nas reuniões de planejamento.",
    figura: "calendario",
    desenho: "Desenho de um quadro de planejamento com quatro semanas; os dias com publicação são mais altos.",
  },
  {
    id: "comercial",
    nome: "Apoio ao time comercial",
    resumo: "Materiais e conteúdos para apoiar a apresentação dos empreendimentos.",
    detalhe: "Apresentações, materiais de venda, apoio em reuniões e preparação de conteúdo para campanhas comerciais, conforme o plano contratado.",
    figura: "maquete",
    desenho: "Desenho de uma mesa de vendas com a maquete de um empreendimento.",
  },
  {
    id: "relatorios",
    nome: "Relatórios de resultados",
    resumo: "Indicadores de marketing acompanhados mês a mês.",
    detalhe: "As análises e recomendações partem dos dados que a empresa disponibilizar.",
    figura: "barras",
    desenho: "Desenho de seis colunas crescentes sobre uma base, como indicadores mês a mês.",
  },
  {
    id: "ia",
    nome: "Melhorias com IA",
    resumo: "Inteligência artificial aplicada à produção de conteúdo.",
    detalhe: "Também serve para encontrar etapas do trabalho que podem ser feitas com menos retrabalho.",
    figura: "modulos",
    desenho: "Desenho de uma grade de módulos, alguns com um controle no topo.",
  },
];

/* ------------------------------------------------------------------ */
/* Atendimento                                                         */
/* ------------------------------------------------------------------ */

export const ATENDIMENTO = {
  titulo: "Presencial quando necessário. Remoto quando fizer mais sentido.",
  texto: "O trabalho combina produção remota e visitas presenciais agendadas conforme as atividades de cada período. Não há dias ou horários fixos.",
  remoto: {
    titulo: "Remoto",
    texto: "O que não depende de estar no empreendimento é feito à distância.",
    itens: ["Edição de vídeos", "Design", "Planejamento", "Relatórios", "Organização de materiais", "Desenvolvimento de conteúdos"],
  },
  presencial: {
    titulo: "Presencial",
    texto: "Na obra, no estande ou no escritório, quando a atividade pede.",
    itens: ["Gravações", "Fotografias", "Visitas aos empreendimentos", "Acompanhamento de obras", "Reuniões", "Atividades das campanhas"],
  },
};


/* ------------------------------------------------------------------ */
/* Campanhas e lançamentos                                             */
/* ------------------------------------------------------------------ */

export interface Campanha {
  id: string;
  nome: string;
  preco: string;
  precoPrefixo?: string;
  descricao: string;
  /** Pavimentos da figura (volume de produção ilustrativo). */
  volume: number;
}

export const CAMPANHAS = {
  titulo: "Quando a demanda aumenta, a produção pode acompanhar.",
  texto:
    "Lançamentos e campanhas costumam pedir mais materiais. Quando a demanda passar do escopo mensal, dá para contratar serviços adicionais mediante orçamento.",
  escopo: { id: "escopo", nome: "Escopo mensal", preco: "No plano", descricao: "O volume previsto em cada plano.", volume: 4 } as Campanha,
  itens: [
    { id: "adicional", nome: "Campanha adicional", precoPrefixo: "a partir de", preco: reais(1500), descricao: "Para aumentos moderados de produção.", volume: 6 },
    { id: "ampliada", nome: "Campanha ampliada", precoPrefixo: "a partir de", preco: reais(2500), descricao: "Para demandas maiores de produção.", volume: 8 },
    { id: "especiais", nome: "Projetos especiais", preco: "Sob orçamento", descricao: "Valor conforme a complexidade.", volume: 10 },
  ] as Campanha[],
  exemplos: ["Vídeos especiais", "Animações e renders 3D", "Apresentações interativas", "Materiais de lançamento", "Captações adicionais", "Eventos"],
  aprovacao: "Nenhum custo adicional é cobrado sem aprovação prévia da Wizzer.",
};

/* ------------------------------------------------------------------ */
/* Projetos extras                                                     */
/* ------------------------------------------------------------------ */

export interface Extra {
  id: string;
  nome: string;
  resumo: string;
  detalhe: string;
  figura: string;
  desenho: string;
}

export const EXTRAS: Extra[] = [
  {
    id: "3d",
    nome: "Vídeos e animações 3D",
    resumo: "Para apresentar ambientes, plantas, empreendimentos e campanhas.",
    detalhe: "Escopo, duração e prazo de cada peça são definidos no orçamento, a partir do material técnico do empreendimento.",
    figura: "giratorio",
    desenho: "Desenho de uma maquete de volumes sobre uma base giratória, com a órbita da câmera ao redor.",
  },
  {
    id: "interativas",
    nome: "Apresentações interativas",
    resumo: "Materiais digitais para explorar imóveis e consultar informações.",
    detalhe: "Podem ser usadas pelo time comercial em atendimentos e reuniões. Esta página é um exemplo do formato.",
    figura: "tela",
    desenho: "Desenho de um tablet com cartões de interface destacados da tela.",
  },
  {
    id: "ferramentas-ia",
    nome: "Ferramentas com IA",
    resumo: "Aplicações para organizar informações e agilizar tarefas.",
    detalhe: "Cada ferramenta parte de um problema concreto da equipe e é orçada conforme a complexidade.",
    figura: "nucleo",
    desenho: "Desenho de um núcleo com módulos de ferramentas encaixados ao redor.",
  },
  {
    id: "automacao",
    nome: "Automação de processos",
    resumo: "Menos atividades repetitivas em marketing e vendas.",
    detalhe: "Começa por um levantamento das tarefas que se repetem; a proposta de automação vem depois, com orçamento próprio.",
    figura: "esteira",
    desenho: "Desenho de uma esteira levando caixas sob uma estação.",
  },
  {
    id: "lancamento",
    nome: "Materiais de lançamento",
    resumo: "Campanhas e conjuntos de materiais para novos empreendimentos.",
    detalhe: "O conjunto é montado conforme o lançamento: peças digitais, impressos, vídeos e apresentações.",
    figura: "estande",
    desenho: "Desenho de um estande de lançamento com painel, balcão, totem e bandeira.",
  },
];

/* ------------------------------------------------------------------ */
/* Condições e perguntas                                               */
/* ------------------------------------------------------------------ */

export const CONDICOES: string[] = [
  "Prestação de serviços por pessoa jurídica.",
  "Atendimento híbrido, com visitas agendadas.",
  "Sem horários fixos.",
  "Prazo inicial sugerido de seis meses.",
  "Revisão após 90 dias.",
  "Pagamento mensal mediante nota fiscal.",
  "Serviços adicionais sujeitos a orçamento.",
  "Despesas externas não incluídas.",
  "Outras empresas do grupo podem ser atendidas mediante negociação.",
];

export interface Pergunta {
  id: string;
  pergunta: string;
  resposta: string[];
}

export const PERGUNTAS: Pergunta[] = [
  {
    id: "visitas",
    pergunta: "Como funcionam as visitas presenciais?",
    resposta: [
      "São agendadas conforme as atividades do período: até uma, duas ou três por semana, de acordo com o plano. Não há dias ou horários fixos.",
      "Visitas que não acontecem numa semana não passam para a seguinte. Cada visita dura o tempo das atividades combinadas, e não equivale a uma jornada integral.",
    ],
  },
  {
    id: "lancamentos",
    pergunta: "Os planos incluem lançamentos?",
    resposta: [
      "Os planos cobrem a produção mensal descrita na comparação. Se um lançamento pedir mais do que isso, é possível contratar uma campanha adicional (a partir de R$ 1.500), uma campanha ampliada (a partir de R$ 2.500) ou um projeto especial, sempre com aprovação prévia.",
    ],
  },
  {
    id: "bonus",
    pergunta: "Como funciona o bônus por vendas?",
    resposta: [
      "A referência é de R$ 500 por unidade elegível vendida, valor apresentado na proposta original de contratação. A aplicação ainda depende de negociação, e os critérios ficam no contrato.",
      "Os valores são brutos, não há garantia de vendas e o trabalho não inclui corretagem nem intermediação imobiliária.",
    ],
  },
  {
    id: "extras",
    pergunta: "É possível contratar projetos extras?",
    resposta: [
      "Sim. Vídeos e animações 3D, apresentações interativas, ferramentas com IA, automação de processos e materiais de lançamento são orçados à parte. Nenhum deles está incluído na mensalidade.",
    ],
  },
  {
    id: "grupo",
    pergunta: "Os serviços podem atender outras empresas do grupo?",
    resposta: ["Sim, mediante negociação. O escopo e o valor são combinados à parte."],
  },
  {
    id: "despesas",
    pergunta: "Quais despesas não estão incluídas?",
    resposta: [
      "Despesas externas: mídia paga, impressões, licenças especiais, deslocamentos extraordinários e contratação de terceiros, salvo acordo específico.",
    ],
  },
  {
    id: "contrato",
    pergunta: "Como fica o contrato?",
    resposta: [
      "Prestação de serviços por pessoa jurídica, com prazo inicial sugerido de seis meses e revisão após 90 dias. O pagamento é mensal, mediante nota fiscal.",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Resumo do plano (encerramento)                                      */
/* ------------------------------------------------------------------ */

const PRINCIPAIS = ["planejamento", "comercial", "relatorios", "reunioes"] as const;

export function resumoPlano(id: PlanoId) {
  const p = planoPorId(id);
  const linha = (lid: string) => COMPARACAO.find((l) => l.id === lid)!;
  const servicos = PRINCIPAIS.map((lid) => ({ servico: linha(lid).servico, valor: valorTexto(linha(lid).valores[id]) }));
  const condicoes = [
    "Visitas agendadas, sem horários fixos e não acumulativas.",
    "Entregas mensais não acumulativas; vídeos de até 90 segundos.",
    "Até duas rodadas de ajustes por material.",
    "Serviços adicionais e despesas externas orçados à parte.",
    "Prazo inicial sugerido de seis meses, com revisão após 90 dias.",
  ];
  return { plano: p, servicos, condicoes };
}

export function resumoTexto(id: PlanoId) {
  const { plano, servicos, condicoes } = resumoPlano(id);
  return [
    `Proposta de marketing para a Wizzer Incorporadora`,
    `Plano ${plano.nome}: ${reais(plano.mensalidade)} por mês`,
    ``,
    `Visitas presenciais: até ${plano.visitasSemana} por semana`,
    `Artes e design: até ${plano.artesMes} por mês`,
    `Vídeos curtos: até ${plano.videosMes} por mês`,
    ...servicos.map((s) => `${s.servico}: ${s.valor}`),
    ``,
    `Condições:`,
    ...condicoes.map((c) => `- ${c}`),
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* Navegação e créditos                                                */
/* ------------------------------------------------------------------ */

export const NAV = [
  { id: "servicos", rotulo: "Serviços" },
  { id: "atendimento", rotulo: "Atendimento" },
  { id: "planos", rotulo: "Planos" },
  { id: "extras", rotulo: "Projetos extras" },
  { id: "condicoes", rotulo: "Condições" },
];


/* ------------------------------------------------------------------ */
/* Capítulos da apresentação                                           */
/* ------------------------------------------------------------------ */

export const CAPITULOS = [
  { id: "topo", nome: "Abertura" },
  { id: "servicos", nome: "Serviços" },
  { id: "atendimento", nome: "Atendimento" },
  { id: "planos", nome: "Planos" },
  { id: "campanhas", nome: "Campanhas" },
  { id: "extras", nome: "Projetos extras" },
  { id: "condicoes", nome: "Condições" },
  { id: "encerramento", nome: "Próximo passo" },
];
