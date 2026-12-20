export interface PlatformModule {
  id: string;
  codigo: string;
  titulo: string;
  categoria: "arquitetura" | "interiores" | "ia_captura" | "gestao_exportacao";
  resumo: string;
  capacidades: string[];
  execucao: "Navegador" | "Navegador + Nuvem" | "Nuvem / API Externa";
  etapaEntrega: string;
}

export interface ProjectExample {
  id: string;
  slug: string;
  titulo: string;
  categoria: "residencial" | "interiores" | "area_gourmet" | "fachada";
  categoriaLabel: string;
  imagem: string;
  imagemAlt: string;
  areaTotalM2: number;
  terrenoDimensao: string;
  pavimentos: number;
  peDireitoM: number;
  estilo: string;
  resumo: string;
  ambientes: string[];
  materiaisPrincipais: string[];
  destaquesTecnicos: string[];
}

export interface PricingPlan {
  id: "gratuito" | "basico" | "profissional" | "avancado";
  nome: string;
  subtitulo: string;
  precoMensalBRL: number;
  precoAnualMensalBRL: number;
  destaque?: boolean;
  ctaLabel: string;
  limites: {
    projetos: string;
    armazenamento: string;
    renderizacoes: string;
    creditosIA: string;
    biblioteca: string;
    exportacoes: string;
  };
  recursos: string[];
}

export interface FaqItem {
  id: string;
  categoria: "plataforma" | "editor_2d_3d" | "escaneamento_ia" | "planos_lgpd";
  pergunta: string;
  resposta: string;
}

export const SITE_META = {
  nome: "Home Designer 3D",
  tagline: "Arquitetura, Design de Interiores e Visualização 3D com Precisão Real",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://homedesigner3d.com.br",
  emailContato: "contato@homedesigner3d.com.br",
  emailSuporte: "suporte@homedesigner3d.com.br",
};

export const PLATFORM_MODULES: PlatformModule[] = [
  {
    id: "planta-2d",
    codigo: "MOD-01",
    titulo: "Editor de Planta Baixa 2D em Metros Reais",
    categoria: "arquitetura",
    resumo:
      "Desenho técnico de paredes conectadas, pavimentos, cotas automáticas, snap inteligente e cálculo instantâneo de áreas e perímetros.",
    capacidades: [
      "Paredes com espessura, altura e junções reais em metros",
      "Portas, janelas e pilares vinculados parametricamente às paredes",
      "Grade configurável, alinhamento ortogonal, edição numérica e desfazer/refazer",
      "Múltiplos pavimentos e dimensões reais de terreno",
    ],
    execucao: "Navegador",
    etapaEntrega: "Etapa 3",
  },
  {
    id: "motor-3d",
    codigo: "MOD-02",
    titulo: "Motor Geométrico Único e Visualização 3D",
    categoria: "arquitetura",
    resumo:
      "Fonte única de dados sincronizando o 2D e o 3D em tempo real. Toda parede ou vão editado na planta atualiza a geometria tridimensional instantaneamente.",
    capacidades: [
      "Extrusão automática de paredes com corte real de portas e janelas",
      "Pisos, tetos, visão dividida (Split View 2D + 3D) e corte de pavimentos",
      "Câmeras orbital, superior e caminhada virtual interna em primeira pessoa",
      "Escala arquitetônica fiel sem duplicação de estados",
    ],
    execucao: "Navegador",
    etapaEntrega: "Etapa 4",
  },
  {
    id: "biblioteca-3d",
    codigo: "MOD-03",
    titulo: "Biblioteca de Objetos 3D (GLB/glTF)",
    categoria: "interiores",
    resumo:
      "Catálogo categorizado com 12 ambientes contendo modelos tridimensionais reais com dimensões métricas, colisão controlada e materiais editáveis.",
    capacidades: [
      "Sala, quarto, cozinha, banheiro, escritório, piscina, garagem e área gourmet",
      "Arrastar e soltar, girar, redimensionar, duplicar, alinhar e favoritar",
      "Controle geométrico de colisões e encaixe magnético em paredes",
      "Móveis planejados paramétricos sob medida",
    ],
    execucao: "Navegador + Nuvem",
    etapaEntrega: "Etapa 5",
  },
  {
    id: "materiais-iluminacao",
    codigo: "MOD-04",
    titulo: "Design de Interiores, Fachadas e Iluminação",
    categoria: "interiores",
    resumo:
      "Acabamentos fisicamente realistas (PBR), áreas externas completas e simulação luminotécnica diurna e noturna.",
    capacidades: [
      "Porcelanato, madeira, mármore, granito, concreto, vidro, tintas e papéis de parede",
      "Ajuste de cor, brilho, reflexos, rugosidade e transparência",
      "Posição solar por horário, spots, pendentes, lustres e fitas LED em Kelvin",
      "Fachadas, muros, telhados, varandas, piscinas e paisagismo",
    ],
    execucao: "Navegador",
    etapaEntrega: "Etapa 6",
  },
  {
    id: "escaneamento",
    codigo: "MOD-05",
    titulo: "Captura de Ambientes Reais e Calibração",
    categoria: "ia_captura",
    resumo:
      "Fotografe paredes, cantos, piso e teto com o celular, informe medidas reais de calibração e reconstrua o ambiente em modelo 2D/3D editável.",
    capacidades: [
      "Captura guiada por cômodo e importação de fotos/vídeos da galeria",
      "Diferenciação explícita entre medida estimada, sensor, manual e confirmada",
      "Reconstrução editável integrada ao editor — não apenas imagem ilustrativa",
      "Comparação direta entre o ambiente original e a proposta reformada",
    ],
    execucao: "Nuvem / API Externa",
    etapaEntrega: "Etapa 7",
  },
  {
    id: "assistente-ia",
    codigo: "MOD-06",
    titulo: "Assistente de Inteligência Artificial Estruturado",
    categoria: "ia_captura",
    resumo:
      "Comandos em linguagem natural traduzidos em operações geométricas reais sobre o projeto, sempre com prévia visual e proteção de medidas.",
    capacidades: [
      "Leitura das dimensões, aberturas, móveis e materiais do cômodo atual",
      "Sugestão de decoração, layouts, iluminação e cozinhas planejadas",
      "Prévia interativa antes de aplicar, com aceitar, rejeitar e desfazer",
      "Bloqueio contra alterações estruturais não autorizadas",
    ],
    execucao: "Nuvem / API Externa",
    etapaEntrega: "Etapa 8",
  },
  {
    id: "render-export",
    codigo: "MOD-07",
    titulo: "Renderização Dedicada e Exportação Profissional",
    categoria: "gestao_exportacao",
    resumo:
      "Pipeline de renderização separado da viewport interativa e exportação validada para documentação técnica, clientes e outros softwares.",
    capacidades: [
      "Câmeras personalizadas em alta resolução com sombras e reflexos realistas",
      "Exportação verificada em PDF, PNG, JPG, GLB, OBJ e DXF (e IFC quando habilitado)",
      "Relatórios completos com planta, 3D, medidas, materiais e orçamento",
      "Compartilhamento controlado com permissões de visualização ou edição",
    ],
    execucao: "Navegador + Nuvem",
    etapaEntrega: "Etapa 9",
  },
  {
    id: "orcamento",
    codigo: "MOD-08",
    titulo: "Orçamento e Lista de Materiais",
    categoria: "gestao_exportacao",
    resumo:
      "Quantitativos extraídos diretamente das áreas reais de pisos, paredes descontando vãos, aberturas e mobiliário do projeto.",
    capacidades: [
      "Cálculo automático de pisos, paredes, tintas, revestimentos, portas e janelas",
      "Cadastro de fornecedores, preços unitários e custos de mão de obra",
      "Rastreabilidade entre valores calculados, estimados e informados manualmente",
      "Relatório de custos por ambiente e consolidado do projeto",
    ],
    execucao: "Navegador + Nuvem",
    etapaEntrega: "Etapa 10",
  },
];

export const PROJECT_EXAMPLES: ProjectExample[] = [
  {
    id: "residencia-vila-horizonte",
    slug: "residencia-vila-horizonte",
    titulo: "Residência Vila Horizonte",
    categoria: "residencial",
    categoriaLabel: "Residencial Completo",
    imagem: "/assets/hero-architecture-twilight.jpg",
    imagemAlt:
      "Residência contemporânea de dois pavimentos em concreto grafite, grandes panos de vidro iluminados e piscina de borda infinita ao entardecer.",
    areaTotalM2: 312,
    terrenoDimensao: "15,00 m × 30,00 m",
    pavimentos: 2,
    peDireitoM: 3.2,
    estilo: "Contemporâneo Arquitetônico",
    resumo:
      "Projeto residencial de dois pavimentos concebido com volumes em concreto aparente grafite, fechamento envidraçado integrado ao terraço em travertino prata e espelho d'água linear.",
    ambientes: [
      "Living integrado (58,4 m²)",
      "Cozinha e jantar (34,2 m²)",
      "4 Suítes no pavimento superior",
      "Terraço coberto e piscina de 12,0 m",
    ],
    materiaisPrincipais: [
      "Concreto arquitetônico grafite fosco",
      "Travertino prata levigado",
      "Esquadrias piso-teto em alumínio anodizado",
      "Iluminação linear indireta 2700K",
    ],
    destaquesTecnicos: [
      "Vãos contínuos de 9,60 m com cálculo de abertura descontado na alvenaria",
      "Simulação solar crepuscular combinada com 14 pontos de luz artificial",
      "Quantitativo automatizado de pisos internos e externos",
    ],
  },
  {
    id: "cozinha-gourmet-monolito",
    slug: "cozinha-gourmet-monolito",
    titulo: "Cozinha & Área Gourmet Monólito",
    categoria: "area_gourmet",
    categoriaLabel: "Interiores & Área Gourmet",
    imagem: "/assets/showcase-kitchen-gourmet.jpg",
    imagemAlt:
      "Cozinha planejada moderna com ilha monolítica em quartzito prata, marcenaria grafite fosca, pendente linear quente e integração com área gourmet externa.",
    areaTotalM2: 64,
    terrenoDimensao: "Integração interna/externa 8,00 m × 8,00 m",
    pavimentos: 1,
    peDireitoM: 2.95,
    estilo: "Minimalista Contemporâneo",
    resumo:
      "Integração total entre cozinha planejada interna e varanda gourmet coberta por meio de portas de correr embutidas, destacando ilha central em quartzito prata e marcenaria grafite.",
    ambientes: [
      "Cozinha planejada com ilha (31,5 m²)",
      "Varanda gourmet com churrasqueira (24,8 m²)",
      "Circulação e acesso ao jardim (7,7 m²)",
    ],
    materiaisPrincipais: [
      "Quartzito prata escovado na ilha e frontão",
      "MDF laca fosca Grafite Noturno sem puxadores",
      "Porcelanato natural 120×120 cm",
      "Perfil LED embutido 3000K + pendente linear",
    ],
    destaquesTecnicos: [
      "Marcenaria modular parametrizada com folgas ergonômicas de 1,10 m",
      "Controle de colisões entre banquetas, ilha e folhas de vidro",
      "Lista de revestimentos e iluminação separada por zona seca e molhada",
    ],
  },
  {
    id: "casa-cantilever-prata",
    slug: "casa-cantilever-prata",
    titulo: "Casa Cantilever Prata",
    categoria: "fachada",
    categoriaLabel: "Fachada & Área Externa",
    imagem: "/assets/showcase-facade-pool.jpg",
    imagemAlt:
      "Fachada residencial contemporânea com bloco superior em balanço de concreto escuro sobre térreo envidraçado em pedra clara, iluminação quente e piscina retangular.",
    areaTotalM2: 268,
    terrenoDimensao: "14,00 m × 28,00 m",
    pavimentos: 2,
    peDireitoM: 3.1,
    estilo: "Moderno Estrutural",
    resumo:
      "Estudo completo de fachada com pavimento superior em balanço estrutural, térreo permeável em pedra natural clara, raia de natação e luminotécnica paisagística noturna.",
    ambientes: [
      "Térreo social integrado (118,0 m²)",
      "Pavimento íntimo em balanço (122,0 m²)",
      "Piscina raia 10,5 m × 3,2 m",
      "Jardim arquitetônico e deck em pedra",
    ],
    materiaisPrincipais: [
      "Revestimento cimentício grafite no volume superior",
      "Pedra calcária prata natural no térreo",
      "Guarda-corpo em vidro laminado incolor",
      "Balizadores externos 2700K IP67",
    ],
    destaquesTecnicos: [
      "Estudo de sombreamento de fachada em três horários do dia",
      "Modelagem simultânea de terreno, piscina, muro e iluminação externa",
      "Exportação de vistas técnicas para aprovação preliminar com cliente",
    ],
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "gratuito",
    nome: "Gratuito",
    subtitulo: "Para conhecer o fluxo 2D/3D e criar seus primeiros ambientes.",
    precoMensalBRL: 0,
    precoAnualMensalBRL: 0,
    ctaLabel: "Criar conta gratuita",
    limites: {
      projetos: "Até 2 projetos ativos",
      armazenamento: "200 MB em nuvem",
      renderizacoes: "3 renderizações HD / mês",
      creditosIA: "10 operações de IA / mês",
      biblioteca: "Biblioteca essencial 3D",
      exportacoes: "PNG e JPG",
    },
    recursos: [
      "Editor de planta baixa 2D em metros reais",
      "Visualização 3D sincronizada em tempo real",
      "Biblioteca essencial de móveis e acabamentos",
      "Salvamento automático na conta",
    ],
  },
  {
    id: "basico",
    nome: "Básico",
    subtitulo: "Para reformas residenciais, estudantes e projetos pessoais completos.",
    precoMensalBRL: 49,
    precoAnualMensalBRL: 39,
    ctaLabel: "Escolher Básico",
    limites: {
      projetos: "Até 10 projetos ativos",
      armazenamento: "2 GB em nuvem",
      renderizacoes: "20 renderizações Full HD / mês",
      creditosIA: "60 operações de IA / mês",
      biblioteca: "Biblioteca completa 3D",
      exportacoes: "PNG, JPG, PDF e Orçamento",
    },
    recursos: [
      "Todos os recursos do plano Gratuito",
      "Escaneamento assistido por fotos com calibração",
      "Biblioteca completa com 12 categorias 3D",
      "Relatório de lista de materiais e estimativa de custos",
    ],
  },
  {
    id: "profissional",
    nome: "Profissional",
    subtitulo: "Para arquitetos, designers de interiores e escritórios em produção.",
    precoMensalBRL: 129,
    precoAnualMensalBRL: 99,
    destaque: true,
    ctaLabel: "Escolher Profissional",
    limites: {
      projetos: "Até 50 projetos ativos",
      armazenamento: "15 GB em nuvem",
      renderizacoes: "100 renderizações 4K / mês",
      creditosIA: "250 operações de IA / mês",
      biblioteca: "Completa + Móveis Planejados",
      exportacoes: "PNG, JPG, PDF, GLB, OBJ e DXF",
    },
    recursos: [
      "Móveis planejados paramétricos e materiais PBR avançados",
      "Exportação CAD/3D validada (DXF, GLB, OBJ) e PDF técnico",
      "Compartilhamento com clientes (visualização ou edição)",
      "Cadastro de fornecedores e tabelas próprias de preços",
    ],
  },
  {
    id: "avancado",
    nome: "Avançado",
    subtitulo: "Para construtoras, estúdios e equipes com alto volume de entregas.",
    precoMensalBRL: 289,
    precoAnualMensalBRL: 229,
    ctaLabel: "Escolher Avançado",
    limites: {
      projetos: "Ilimitados (uso justo)",
      armazenamento: "100 GB em nuvem",
      renderizacoes: "300 renderizações 4K prioritárias / mês",
      creditosIA: "1.000 operações de IA / mês",
      biblioteca: "Completa + Upload GLB próprio",
      exportacoes: "Todos os formatos + Relatório White-Label",
    },
    recursos: [
      "Upload de modelos GLB/glTF proprietários do escritório",
      "Fila prioritária de renderização e reconstrução por IA",
      "Relatórios de apresentação personalizados sem marca d'água",
      "Suporte prioritário e acompanhamento dedicado",
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    categoria: "plataforma",
    pergunta: "O Home Designer 3D funciona direto no navegador ou precisa instalar software?",
    resposta:
      "A plataforma principal funciona diretamente no navegador em computadores, tablets e celulares modernos, sem exigir instalação pesada. Recursos futuros que dependem de sensores físicos dedicados (como LiDAR/ARKit RoomPlan no iOS) serão integrados via aplicativo complementar conectado à mesma conta.",
  },
  {
    id: "faq-2",
    categoria: "editor_2d_3d",
    pergunta: "O editor 2D e o editor 3D usam medidas reais sincronizadas?",
    resposta:
      "Sim. Toda a plataforma é construída sobre um núcleo geométrico único em metros reais. Ao alterar o comprimento de uma parede, a posição de uma porta ou a altura de um peitoril no 2D, o modelo 3D e os cálculos de área são atualizados automaticamente sobre o mesmo conjunto de dados.",
  },
  {
    id: "faq-3",
    categoria: "escaneamento_ia",
    pergunta: "As medidas obtidas por fotos substituem um levantamento técnico profissional?",
    resposta:
      "Não. A reconstrução por fotografias gera uma geometria editável que pode e deve ser calibrada com medidas manuais informadas por você. A plataforma diferencia claramente medidas estimadas por imagem, medidas por sensor, informadas manualmente e confirmadas — e não substitui projetos executivos ou responsabilidade técnica (CAU/CREA) quando exigidos.",
  },
  {
    id: "faq-4",
    categoria: "escaneamento_ia",
    pergunta: "A inteligência artificial pode alterar medidas das minhas paredes sem permissão?",
    resposta:
      "Não. O assistente de IA traduz comandos em operações estruturadas validadas pelo motor geométrico, apresenta uma prévia antes de aplicar alterações importantes e bloqueia modificações estruturais ou dimensionais sem sua confirmação explícita.",
  },
  {
    id: "faq-5",
    categoria: "planos_lgpd",
    pergunta: "Quem é o proprietário dos projetos que eu criar na plataforma?",
    resposta:
      "Os projetos arquitetônicos criados por você pertencem a você. A plataforma aplica isolamento de dados por conta no banco de dados (RLS) e segue a LGPD, com registro auditável de consentimentos, controle de cookies e opções de exportação e exclusão definitiva de conta.",
  },
  {
    id: "faq-6",
    categoria: "planos_lgpd",
    pergunta: "As assinaturas e pagamentos já estão cobrando nesta etapa inicial?",
    resposta:
      "Ainda não. Estamos seguindo rigorosamente o cronograma de engenharia por etapas: esta é a Etapa 1 (Fundação, Identidade Visual e Site Institucional). A autenticação com persistência entra na Etapa 2, e a cobrança real com confirmação por webhook será ativada somente na Etapa 12.",
  },
];

export const LEGAL_DOCUMENTS_INDEX = [
  "Termos de Uso",
  "Política de Privacidade (LGPD)",
  "Política de Cookies",
  "Política de Uso Aceitável",
  "Diretrizes de Utilização da Inteligência Artificial",
  "Política de Cancelamento e Reembolso",
  "Política de Direitos Autorais e Propriedade Intelectual",
  "Regras de Envio de Fotografias, Vídeos e Projetos",
  "Avisos sobre Limitações Técnicas",
  "Informações sobre Armazenamento e Tratamento de Dados",
];
