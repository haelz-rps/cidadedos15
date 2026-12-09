// Monta o texto falado de uma rota (português do Brasil). Funções puras:
// rodam em Node e não tocam em DOM nem em speechSynthesis.
//
// Entrada: o lugar ({nome, nota}) e a rota ({dist, seg, estimada, passos}),
// onde `passos` vem do OSRM (ver passosDaResposta em mapa/rota.js).
// Saída: lista de frases curtas — frases curtas evitam o corte de falas longas
// do Chrome e deixam o cancelamento (parar) mais responsivo.

const MAX_PASSOS = 10;       // rota de 15 min não deve virar discurso
const PASSO_CURTO_M = 15;    // trechos menores que isso são fundidos ao anterior

const DIRECAO = {
  'uturn': 'faça o retorno',
  'sharp right': 'faça uma curva fechada à direita',
  'right': 'vire à direita',
  'slight right': 'vá levemente para a direita',
  'straight': 'continue em frente',
  'slight left': 'vá levemente para a esquerda',
  'left': 'vire à esquerda',
  'sharp left': 'faça uma curva fechada à esquerda'
};

const PONTOS_CARDEAIS = [
  'norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'
];

export function cardeal(graus) {
  const g = ((graus % 360) + 360) % 360;
  return PONTOS_CARDEAIS[Math.round(g / 45) % 8];
}

// "120 metros", "1 quilômetro", "1,2 quilômetros". Por extenso para o
// sintetizador não ler "m" como "eme".
export function falarDistancia(metros) {
  if (metros < 1000) {
    const m = Math.max(10, Math.round(metros / 10) * 10);
    return m + ' metros';
  }
  const km = Math.round(metros / 100) / 10;
  const txt = String(km).replace('.', ',');
  return txt + (km === 1 ? ' quilômetro' : ' quilômetros');
}

export function falarMinutos(segundos) {
  const min = Math.max(1, Math.round(segundos / 60));
  return min + (min === 1 ? ' minuto' : ' minutos');
}

// Preposição + nome da via: "na Rua do Bom Jesus", "no Cais do Apolo".
// Nomes sem tipo reconhecível ficam com "em" (neutro).
const FEMININO = /^(rua|avenida|av\.?|travessa|pra[cç]a|ponte|ladeira|estrada|alameda|rodovia)(?![a-zà-ú])/i;
const MASCULINO = /^(cais|largo|p[aá]tio|beco|viaduto|t[uú]nel|corredor)(?![a-zà-ú])/i;

export function emVia(rua) {
  const r = expandir(rua);
  if (FEMININO.test(r)) return 'na ' + r;
  if (MASCULINO.test(r)) return 'no ' + r;
  return 'em ' + r;
}

// Abreviações que o sintetizador leria letra a letra.
const ABREVIACOES = [
  [/\bAv\.\s*/g, 'Avenida '], [/\bR\.\s+/g, 'Rua '], [/\bPç\.\s*/g, 'Praça '],
  [/\bTv\.\s*/g, 'Travessa '], [/\bDr\.\s*/g, 'Doutor '], [/\bSta\.\s*/g, 'Santa ']
];
export function expandir(texto) {
  return ABREVIACOES.reduce((t, [re, por]) => t.replace(re, por), texto);
}

function comRua(frase, rua) {
  return rua ? frase + ' ' + emVia(rua) : frase;
}

// Uma frase por passo do OSRM, ou null se o passo não merece fala.
export function frasePasso(passo, dist) {
  const { tipo, modificador, rua, bearing } = passo;
  const d = falarDistancia(dist);

  switch (tipo) {
    case 'depart': {
      const rumo = isFinite(bearing) ? ' para o ' + cardeal(bearing) : '';
      return 'Comece caminhando' + rumo + (rua ? ' ' + emVia(rua) : '') + ', por ' + d + '.';
    }
    case 'arrive':
      return null; // a chegada é dita no fechamento
    case 'roundabout':
    case 'rotary':
    case 'roundabout turn':
      return 'Na rotatória, siga a saída indicada e continue por ' + d + '.';
    case 'continue':
    case 'new name':
    case 'merge':
      return comRua('Continue em frente', rua) + ' por ' + d + '.';
    case 'end of road':
    case 'turn':
    case 'fork':
    case 'on ramp':
    case 'off ramp':
    default: {
      if (!DIRECAO[modificador] || modificador === 'straight') {
        return comRua('Continue em frente', rua) + ' por ' + d + '.';
      }
      const base = comRua(DIRECAO[modificador], rua);
      return base.charAt(0).toUpperCase() + base.slice(1) + ' e siga por ' + d + '.';
    }
  }
}

// Funde passos muito curtos no anterior (calçadas que o OSM corta em pedaços)
// para a voz não atropelar o usuário com "vire, vire, vire".
function consolidar(passos) {
  const saida = [];
  for (const p of passos) {
    const ant = saida[saida.length - 1];
    if (ant && p.tipo !== 'arrive' && p.dist < PASSO_CURTO_M && ant.tipo !== 'depart') {
      ant.dist += p.dist;
    } else {
      saida.push({ ...p });
    }
  }
  return saida;
}

export function montarNarracao(lugar, rota) {
  const frases = [];
  const destino = lugar.nome + (lugar.nota ? ', ' + expandir(lugar.nota) : '');

  if (rota.estimada || !rota.passos || !rota.passos.length) {
    frases.push('Caminho até ' + destino + '.');
    frases.push('Fica a cerca de ' + falarDistancia(rota.dist) + ', em linha reta.');
    frases.push('Não consegui calcular as ruas agora. A linha no mapa mostra a direção.');
    return frases;
  }

  frases.push('Caminho até ' + destino + '.');
  frases.push('São cerca de ' + falarDistancia(rota.dist) + ', ' +
    falarMinutos(rota.seg) + ' a pé.');

  const passos = consolidar(rota.passos).filter((p) => p.tipo !== 'arrive');
  const falados = passos.slice(0, MAX_PASSOS);
  for (const p of falados) {
    const f = frasePasso(p, p.dist);
    if (f) frases.push(f);
  }
  if (passos.length > MAX_PASSOS) {
    frases.push('Depois, siga o caminho azul no mapa.');
  }

  frases.push('Você chegou em ' + lugar.nome + '.');
  frases.push('Para levar o caminho no celular, use o código QR na tela.');
  return frases;
}
