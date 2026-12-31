// Textos, links e mídias da landing. Itens marcados como "a confirmar" em docs/REDESIGN.md
// vêm da página anterior e precisam de confirmação da cliente antes da publicação.

import { WHATSAPP_URL } from '@adriana/ui/marca';

export { WHATSAPP_URL };
export const INSTAGRAM_URL = 'https://www.instagram.com/adrianalhuz/';

// Cada mensagem explicita o motivo do contato sem enviar dados automaticamente.
export const whatsappContato = (mensagem: string) =>
  `${WHATSAPP_URL}?text=${encodeURIComponent(mensagem)}`;

export const contatos = {
  simulacao: whatsappContato('Olá, Adriana! Vim pelo site e gostaria de receber uma simulação personalizada.'),
  etapas: whatsappContato('Olá, Adriana! Vim pelo site e quero entender os prazos e as etapas do plano.'),
  duvidas: whatsappContato('Olá, Adriana! Li as dúvidas frequentes no seu site e gostaria de esclarecer algumas condições.'),
  depoimentos: whatsappContato('Olá, Adriana! Vi os relatos no seu site e gostaria de conhecer os planos.'),
};

export const heroTitulo = [
  { texto: 'Planeje sua cirurgia plástica', destaque: false },
  { texto: 'em até 120x no boleto.', destaque: true },
];

export const navItems = [
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#depoimentos', label: 'Depoimentos' },
  { href: '#duvidas', label: 'Dúvidas' },
];

export const trustItems = [
  { value: '12 anos', label: 'de experiência em vendas' },
  { value: '9 anos', label: 'atuando na Belocorp' },
  { value: '4.000+', label: 'mulheres atendidas' },
];

export const passos = [
  {
    titulo: 'Vamos conversar sobre o seu plano',
    desc: 'Me conte o que você já sabe sobre o procedimento e qual valor pretende planejar. Vou te orientar sobre as opções disponíveis.',
  },
  {
    titulo: 'Compare os valores',
    desc: 'Você recebe opções de entrada, parcelas no boleto, custo total e prazos para avaliar com calma o que faz sentido no seu orçamento.',
  },
  {
    titulo: 'Decida com clareza',
    desc: 'Se decidir contratar, confira as taxas, as regras de cancelamento e as condições de liberação antes de assinar e iniciar os pagamentos.',
  },
  {
    titulo: 'Acompanhe seu planejamento',
    desc: 'Ao cumprir as condições contratuais, você pode solicitar a liberação do plano. A realização da cirurgia depende também da avaliação médica.',
  },
];

export const esclarecer = [
  {
    titulo: 'Opções de pagamento',
    itens: [
      'Pagamento programado no boleto bancário.',
      'O pagamento por boleto não compromete o limite do cartão.',
      'Confira o valor da entrada, as taxas e o custo total antes de contratar.',
    ],
  },
  {
    titulo: 'Prazos e regras',
    itens: [
      'A liberação depende das condições do contrato, incluindo carência mínima e parcelas exigidas para o prazo escolhido.',
      'Confirme prazos, médicos e cidades disponíveis para o seu caso.',
      'Revise as regras por escrito antes de contratar.',
    ],
  },
  {
    titulo: 'Acompanhamento',
    itens: [
      'Atendimento personalizado do início ao fim do processo.',
      'Você conversa diretamente com a Adriana, que acompanha as etapas do planejamento.',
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
    legenda: 'Um registro do atendimento e da orientação sobre o plano.',
  },
  {
    id: 'video2',
    src: '/video2-web.mp4',
    poster: '/posters/video2.jpg',
    titulo: 'Mensagem de gratidão',
    legenda: 'Um relato de gratidão compartilhado por uma cliente.',
  },
  {
    id: 'video3',
    src: '/video3-web.mp4',
    poster: '/posters/video3.jpg',
    titulo: 'Agradecimento à Adriana',
    legenda: 'Uma mensagem de carinho pelo atendimento recebido.',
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
    pergunta: 'Preciso ter o valor inteiro da cirurgia à vista?',
    resposta: 'Os planos programados permitem organizar o pagamento em parcelas no boleto. Você pode comparar os prazos no simulador e conversar comigo para confirmar a entrada e as condições disponíveis.',
  },
  {
    pergunta: 'Quanto vou pagar de entrada e taxas?',
    resposta: 'O valor depende da modalidade e do crédito escolhido. Na simulação personalizada, eu apresento o valor de entrada, as parcelas, as taxas aplicáveis e o custo total para você conferir antes de contratar.',
  },
  {
    pergunta: 'Posso antecipar parcelas?',
    resposta: 'A possibilidade de antecipação e seu efeito sobre o prazo de liberação dependem do contrato. Mesmo antecipando, pode haver uma carência mínima. Vamos conferir essas regras juntas.',
  },
  {
    pergunta: 'O que acontece se eu precisar cancelar ou mudar o plano?',
    resposta: 'As condições de cancelamento, eventual devolução de valores e alteração do plano dependem do contrato. Peça essas regras por escrito antes de decidir.',
  },
  {
    pergunta: 'O plano inclui médico, hospital e anestesia?',
    resposta: 'O que está previsto no orçamento depende do procedimento, dos profissionais e da modalidade contratada. É importante conferir os itens incluídos e os custos adicionais com a equipe responsável.',
  },
  {
    pergunta: 'Isso é um consórcio?',
    resposta: 'Não. É um plano programado específico para cirurgia plástica, com regras claras de carência e liberação, focado em planejamento e previsibilidade.',
  },
  {
    pergunta: 'Posso operar imediatamente?',
    resposta: 'A liberação depende da modalidade contratada. Há planos que exigem carência mínima e o pagamento de uma quantidade de parcelas. Eu explico os prazos e requisitos da opção que você está avaliando.',
  },
  {
    pergunta: 'Quem tem restrição no CPF pode contratar?',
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
  'Sou a Adriana. Trabalho com vendas há 12 anos e, há 9 anos na Belocorp, ajudo mulheres a entender as opções de planejamento para uma cirurgia plástica.',
  'Já atendi mais de 4 mil mulheres. Sei que cada pessoa tem um orçamento, um momento de vida e dúvidas diferentes. Por isso, gosto de conversar e explicar tudo com calma.',
  'Meu compromisso é ajudar você a conhecer os valores, os prazos e as regras do plano para tomar sua decisão com tranquilidade. Pode conversar comigo, sem pressão para contratar.',
];
