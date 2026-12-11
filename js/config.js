// Dados e constantes do totem. Coordenadas em [lon, lat] soltas como {lon, lat}.
// Coordenadas conferidas no OpenStreetMap (o mesmo mapa do totem).

// Posição fixa do totem: CESAR School, Prédio Brum (Rua do Brum, 77). Não se
// move: as rotas e distâncias sempre partem daqui. Daqui o roteador sai pela
// própria Rua do Brum.
export const TOTEM = Object.freeze({ lon: -34.8720, lat: -8.0598 });

export const LUGARES = [
  {
    id: 'marco-zero',
    nome: 'Marco Zero',
    nota: 'Praça Rio Branco',
    lon: -34.8711, lat: -8.0631,
    wiki: ['Marco Zero (Recife)', 'Praça Rio Branco (Recife)', 'Recife Antigo']
  },
  {
    id: 'paco-do-frevo',
    nome: 'Paço do Frevo',
    nota: 'Praça do Arsenal',
    lon: -34.8716, lat: -8.0615,
    wiki: ['Paço do Frevo', 'Frevo']
  },
  {
    id: 'sinagoga',
    nome: 'Sinagoga Kahal Zur Israel',
    nota: 'Rua do Bom Jesus',
    lon: -34.8714, lat: -8.0618,
    wiki: ['Sinagoga Kahal Zur Israel']
  },
  {
    id: 'torre-malakoff',
    nome: 'Torre Malakoff',
    nota: 'Praça do Arsenal',
    lon: -34.8708, lat: -8.0608,
    wiki: ['Torre Malakoff', 'Torre Malakoff (Recife)']
  },
  {
    id: 'caixa-cultural',
    nome: 'CAIXA Cultural Recife',
    nota: 'Av. Alfredo Lisboa',
    lon: -34.8713, lat: -8.0626,
    wiki: ['Caixa Cultural', 'Caixa Econômica Federal']
  },
  {
    id: 'cais-do-sertao',
    nome: 'Museu Cais do Sertão',
    nota: 'Av. Alfredo Lisboa',
    lon: -34.8705, lat: -8.0612,
    wiki: ['Cais do Sertão', 'Museu Cais do Sertão', 'Luiz Gonzaga']
  },
  {
    id: 'centro-artesanato',
    nome: 'Centro de Artesanato de Pernambuco',
    nota: 'Marco Zero, Armazém 11',
    // Na frente do armazém: o ponto no meio dele cai num caminho interno que o
    // roteador só alcança dando a volta pelo norte (1,4 km em vez de ~550 m).
    lon: -34.8710, lat: -8.0623,
    wiki: ['Centro de Artesanato de Pernambuco', 'Artesanato']
  },
  {
    id: 'bonecos-gigantes',
    nome: 'Embaixada dos Bonecos Gigantes',
    nota: 'Rua do Bom Jesus',
    lon: -34.8716, lat: -8.0607,
    wiki: ['Embaixada dos Bonecos Gigantes', 'Bonecos gigantes de Olinda']
  },
  {
    id: 'paco-alfandega',
    nome: 'Paço Alfândega',
    nota: 'Rua da Alfândega',
    lon: -34.8737, lat: -8.0648,
    wiki: ['Paço Alfândega', 'Alfândega do Recife']
  },
  {
    id: 'madre-de-deus',
    nome: 'Igreja da Madre de Deus',
    nota: 'Rua da Madre de Deus',
    lon: -34.8739, lat: -8.0643,
    wiki: ['Igreja da Madre de Deus (Recife)', 'Igreja Madre de Deus (Recife)']
  },
  {
    id: 'rua-da-moeda',
    nome: 'Rua da Moeda',
    nota: 'Bares e casarões',
    lon: -34.8729, lat: -8.0646,
    wiki: ['Rua da Moeda', 'Bairro do Recife']
  },
  {
    id: 'centro-cultural-correios',
    nome: 'Centro Cultural Correios',
    nota: 'Av. Marquês de Olinda',
    lon: -34.8738, lat: -8.0636,
    wiki: ['Centro Cultural Correios Recife', 'Centro Cultural Correios']
  },
  {
    id: 'teatro-apolo',
    nome: 'Teatro Apolo',
    nota: 'Rua do Apolo',
    lon: -34.8726, lat: -8.0615,
    wiki: ['Teatro Apolo (Recife)', 'Teatro Apolo']
  },
  {
    id: 'igreja-do-pilar',
    nome: 'Igreja do Pilar',
    nota: 'Rua de São Jorge',
    lon: -34.8702, lat: -8.0561,
    wiki: ['Igreja de Nossa Senhora do Pilar (Recife)', 'Igreja do Pilar (Recife)']
  },
  {
    id: 'forte-do-brum',
    nome: 'Forte do Brum',
    nota: 'Praça Comunidade Luso-Brasileira',
    lon: -34.8707, lat: -8.0528,
    wiki: ['Forte do Brum', 'Forte de São João Batista do Brum']
  }
];

export const TEMPOS = {
  repeticaoAtraso: 450,      // ms segurando o joystick até a primeira repetição
  repeticaoIntervalo: 300,   // ms entre repetições seguintes
  inatividadeMs: 90000,      // sem comandos por 90 s -> volta à visão geral
  descansoMs: 120000,        // sem interação por 2 min -> papel de parede
  descansoTrocaMs: 8000,     // tempo de cada imagem do papel de parede
  apresentacaoMs: 3500       // ao selecionar: câmera gira em volta do lugar (0 desliga)
};

// Imagens do papel de parede, na ordem em que passam (pasta fotos/): só as
// artes "Recife em 15 minutos", uma por cor de fundo.
// Música da tela de repouso: toca em loop enquanto o papel de parede está na
// tela. Coloque o arquivo em musica/ (mp3, ogg ou m4a). '' desliga.
export const MUSICA_DESCANSO = 'musica/descanso.mp3';
export const VOLUME_MUSICA = 0.5; // 0 a 1

export const IMAGENS_DESCANSO = [
  'fotos/WhatsApp Image 2026-12-10 at 14.58.10.jpeg',      // verde claro
  'fotos/WhatsApp Image 2026-12-10 at 14.58.11 (3).jpeg',  // vermelho
  'fotos/WhatsApp Image 2026-12-10 at 14.58.11 (1).jpeg',  // azul
  'fotos/WhatsApp Image 2026-12-10 at 14.58.12 (1).jpeg',  // preto
  'fotos/WhatsApp Image 2026-12-10 at 14.58.10 (1).jpeg'   // branco
];
