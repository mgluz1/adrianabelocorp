// Textos, links e mídias da landing. Itens marcados como "a confirmar" em REDESIGN.md
// vêm da página anterior e precisam de confirmação da cliente antes da publicação.

export const WHATSAPP_URL = 'https://wa.me/556281224726';
export const INSTAGRAM_URL = 'https://www.instagram.com/adrianalhuz/';

export const heroTitulo = [
  { texto: 'Sua cirurgia plástica no boleto,', destaque: false },
  { texto: 'no seu tempo.', destaque: true },
];

export const navItems = [
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#depoimentos', label: 'Depoimentos' },
  { href: '#duvidas', label: 'Dúvidas' },
];

export const trustItems = [
  { value: '12 anos', label: 'de experiência na área de vendas' },
  { value: '9 anos', label: 'atuando na Belocorp' },
  { value: '4.000+', label: 'mulheres atendidas' },
];

export const passos = [
  {
    titulo: 'Atendimento personalizado',
    desc: 'Você me conta qual é o seu sonho e eu analiso o seu caso individualmente, sem julgamentos.',
  },
  {
    titulo: 'O plano ideal',
    desc: 'Apresento as opções de parcelamento no boleto, considerando o seu orçamento.',
  },
  {
    titulo: 'Início do pagamento',
    desc: 'Você começa a pagar o seu plano conhecendo os prazos e as carências descritos nas condições.',
  },
  {
    titulo: 'A realização',
    desc: 'Cumpridas as condições do plano, você segue para o procedimento com os profissionais da rede disponível.',
  },
];

export const esclarecer = [
  {
    titulo: 'Opções de pagamento',
    itens: [
      'Pagamento programado no boleto bancário.',
      'As parcelas não utilizam o limite do cartão de crédito.',
      'Peça o custo total do plano para comparar com outras formas de pagamento.',
    ],
  },
  {
    titulo: 'Prazos e regras',
    itens: [
      'O procedimento é liberado após a carência ou o pagamento de um percentual, geralmente 50%.',
      'Confirme prazos, médicos e cidades disponíveis para o seu caso.',
      'Revise as regras por escrito antes de contratar.',
    ],
  },
  {
    titulo: 'Acompanhamento',
    itens: [
      'Atendimento personalizado do início ao fim do processo.',
      'A Adriana é o seu ponto de contato durante o planejamento.',
      'Tire dúvidas no seu ritmo, pelo WhatsApp.',
    ],
  },
];

export const procedimentos = [
  'Prótese mamária',
  'Mastopexia',
  'Lipoaspiração',
  'Abdominoplastia',
  'Rinoplastia',
  'Mamoplastia redutora',
  'Blefaroplastia',
  'Gluteoplastia',
  'Ninfoplastia',
  'Otoplastia',
];

// Os arquivos de vídeo originais são preservados. As versões -web.mp4 têm a mesma
// resolução e duração, com bitrate menor. Os posters são quadros dos próprios vídeos.
export const videos = [
  {
    id: 'video1',
    src: '/video1-web.mp4',
    poster: '/posters/video1.jpg',
    titulo: 'Atendimento com a Adriana',
    legenda: 'Gravação de atendimento com documentos do plano.',
  },
  {
    id: 'video2',
    src: '/video2-web.mp4',
    poster: '/posters/video2.jpg',
    titulo: 'Mensagem de gratidão',
    legenda: 'Gravação em hospital, com agradecimento.',
  },
  {
    id: 'video3',
    src: '/video3-web.mp4',
    poster: '/posters/video3.jpg',
    titulo: 'Agradecimento à Adriana',
    legenda: 'Mensagem de agradecimento e parabéns dirigida à Adriana.',
  },
];

export const depoimentos = [
  {
    nome: 'Anna Paula',
    texto: 'Meninas que tem dúvidas se a belocorp é confiável!!! Eu operei com eles, minha melhor escolha !!!! Nenhum arrependimento!',
  },
  {
    nome: 'Janaina Myekoo',
    texto: 'Fiz minha cirurgia com elas há cerca de um ano e meio e foi uma excelente escolha para quem não consegue pagar tudo à vista. O atendimento sempre foi muito atencioso, com tudo explicado de forma clara e transparente. Fiquei muito satisfeita com o processo e, inclusive, pretendo realizar outro procedimento em breve com elas.',
  },
];

export const faqItems = [
  {
    pergunta: 'Isso é um consórcio?',
    resposta: 'Não. É um plano programado específico para cirurgia plástica, com regras claras de carência e liberação, focado em planejamento e previsibilidade.',
  },
  {
    pergunta: 'Posso operar imediatamente?',
    resposta: 'O plano exige o cumprimento de uma carência ou o pagamento de um percentual (geralmente 50%) para a liberação do procedimento. As condições são explicadas na consultoria, caso a caso.',
  },
  {
    pergunta: 'Quem está com nome sujo pode contratar?',
    resposta: 'Cada caso é analisado individualmente. Na conversa, verificamos o seu perfil e quais opções estão disponíveis para você.',
  },
  {
    pergunta: 'Posso escolher o médico e a cidade?',
    resposta: 'Em geral, a escolha depende da rede de profissionais e das cidades disponíveis no seu plano. Confirmamos essas possibilidades na conversa.',
  },
  {
    pergunta: 'Preciso de avalista?',
    resposta: 'Em algumas situações específicas pode ser solicitado, mas nós avaliamos o seu perfil primeiro para encontrar a melhor solução.',
  },
];

export const sobreParagrafos = [
  'Com 12 anos de experiência na área de vendas e há 9 anos atuando especificamente na Belocorp, minha missão é pegar na sua mão e mostrar que a sua cirurgia plástica é possível.',
  'Já atendi mais de 4.000 mulheres e ajudei centenas delas a avançarem rumo à realização desse sonho. Eu entendo as suas dúvidas, os seus medos e a sua ansiedade.',
  'Por isso, meu atendimento não é apenas uma venda. É uma consultoria personalizada para encontrar o caminho financeiro mais seguro para você. As regras do plano estão descritas em contrato, e eu explico cada uma delas antes da sua decisão.',
];
