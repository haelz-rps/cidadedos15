// Dados e constantes do totem. Coordenadas em [lon, lat] soltas como {lon, lat}.
// A posição do totem é estimada; arraste o marcador no mapa para calibrar.

export const TOTEM_PADRAO = { lon: -34.8722, lat: -8.0592 };
export const ENDERECO_TOTEM = 'Avenida Cais do Apolo, 77, Recife'; // CESAR School, Prédio Brum
export const CHAVE_TOTEM = 'totem-recife-antigo';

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
    lon: -34.8714, lat: -8.0617,
    wiki: ['Paço do Frevo', 'Frevo']
  },
  {
    id: 'sinagoga',
    nome: 'Sinagoga Kahal Zur Israel',
    nota: 'Rua do Bom Jesus',
    lon: -34.8722, lat: -8.0627,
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
    lon: -34.8714, lat: -8.0636,
    wiki: ['Caixa Cultural', 'Caixa Econômica Federal']
  }
];

export const TEMPOS = {
  repeticaoAtraso: 450,      // ms segurando o joystick até a primeira repetição
  repeticaoIntervalo: 300,   // ms entre repetições seguintes
  inatividadeMs: 90000       // sem comandos por 90 s -> volta à visão geral
};

export const TEXTO_ORIGEM = {
  estimada: 'Posição estimada. Arraste o totem no mapa até o prédio.',
  endereco: 'Posição pelo endereço (Av. Cais do Apolo, 77). Arraste para ajustar.',
  ajustada: 'Posição ajustada por você.'
};
