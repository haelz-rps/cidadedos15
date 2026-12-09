// Voz do totem: fala as frases da narração com a Web Speech API, deixa
// escolher entre as vozes em português instaladas e guarda as preferências
// (silenciar e voz escolhida) no navegador.
//
// Vozes que costumam existir:
//   Chrome: "Google português do Brasil" (neural, online, feminina)
//   Edge:   "Microsoft Francisca Online (Natural)" (feminina),
//           "Microsoft Antonio Online (Natural)" (masculina),
//           "Microsoft Thalita Online (Natural)" (feminina)
//   Windows (offline): "Microsoft Maria" (feminina), "Microsoft Daniel" (masculina)
// A Web Speech API não informa o gênero da voz: ele é deduzido pelo nome.
//
// A fala é tocada em cadeia (uma frase por vez, a próxima só no fim da
// anterior) e repete a narração inteira um número fixo de vezes. Isso evita
// a fila do navegador, que no Chrome às vezes reproduz falas antigas de novo.
//
// Atenção: o Chrome só deixa falar depois de algum gesto na página (um clique
// ou tecla). No totem, o clique em "Conectar joystick" já conta.

import { lerJSON, gravarJSON } from '../util/armazenamento.js';

const CHAVE_MUDO = 'totem-voz-mudo';
const CHAVE_VOZ = 'totem-voz-nome';
export const REPETICOES = 2;   // a narração é dita 2 vezes e para
const PAUSA_ENTRE_MS = 1500;   // silêncio antes de repetir

const FEMININAS = /francisca|thalita|maria|luciana|fernanda|raquel|leila|yara|brenda|elza|giovanna|let[ií]cia|manuela|camila|vit[oó]ria|joana|helia|google portugu[eê]s/i;
const MASCULINAS = /antonio|ant[oô]nio|daniel|donato|f[aá]bio|humberto|j[uú]lio|nicolau|val[eé]rio|duarte|ricardo|cristiano/i;

export function generoDaVoz(v) {
  const nome = v.name || '';
  if (MASCULINAS.test(nome)) return 'homem';
  if (FEMININAS.test(nome)) return 'mulher';
  return '';
}

function ehNeural(v) {
  return /natural|neural|online|^google/i.test(v.name || '');
}

// Quanto maior a nota, melhor a voz para o totem.
export function notaDaVoz(v) {
  const lang = (v.lang || '').toLowerCase().replace('_', '-');
  if (!lang.startsWith('pt')) return -1;
  const nome = v.name || '';
  let nota = lang === 'pt-br' ? 10 : 1;              // pt-PT só em último caso
  if (/natural|neural|online/i.test(nome)) nota += 20; // vozes neurais (Edge)
  if (/^google/i.test(nome)) nota += 15;               // voz do Google (Chrome)
  if (/francisca/i.test(nome)) nota += 3;
  return nota;
}

// Vozes em português, da melhor para a pior.
export function listarVozes(vozes) {
  return vozes
    .filter((v) => notaDaVoz(v) >= 0)
    .sort((a, b) => notaDaVoz(b) - notaDaVoz(a));
}

export function escolherVoz(vozes, nomePreferido) {
  const lista = listarVozes(vozes);
  return lista.find((v) => v.name === nomePreferido) || lista[0] || null;
}

// "Microsoft Francisca Online (Natural) - Portuguese (Brazil)" -> "Francisca · mulher · IA"
export function rotuloDaVoz(v) {
  let nome = (v.name || '')
    .replace(/^Microsoft\s+/i, '')
    .replace(/\s+Online.*$/i, '')
    .replace(/\s+-\s+.*$/, '')
    .replace(/^Google portugu[eê]s do Brasil$/i, 'Google');
  const partes = [nome];
  const g = generoDaVoz(v);
  if (g) partes.push(g);
  if (ehNeural(v)) partes.push('IA');
  if (!/br/i.test(v.lang || '')) partes.push('Portugal');
  return partes.join(' · ');
}

export function criarVoz({ aoMudar, aoListar } = {}) {
  const sintese = globalThis.speechSynthesis;
  const disponivel = !!sintese && typeof SpeechSynthesisUtterance !== 'undefined';
  let mudo = lerJSON(CHAVE_MUDO) === true;
  let nomePreferido = lerJSON(CHAVE_VOZ);
  let vozes = [];
  let voz = null;

  // Cada fala nova ganha um número; callbacks de falas antigas (canceladas)
  // veem que o número mudou e não continuam a cadeia.
  let falaAtual = 0;
  let utterAtual = null;   // referência viva: o Chrome perde o onend se o objeto for coletado
  let timerPausa = 0;

  function carregarVozes() {
    if (!disponivel) return;
    vozes = listarVozes(sintese.getVoices());
    voz = escolherVoz(vozes, nomePreferido);
    if (aoListar) aoListar(vozes, voz);
  }
  if (disponivel) {
    carregarVozes();
    sintese.addEventListener?.('voiceschanged', carregarVozes);
  }

  function parar() {
    falaAtual++;
    clearTimeout(timerPausa);
    utterAtual = null;
    if (disponivel) sintese.cancel();
  }

  function tocar(texto, id, aoTerminar) {
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = (voz && voz.lang) || 'pt-BR';
    if (voz) u.voice = voz;
    u.rate = 1;
    u.pitch = 1;
    const seguir = () => { if (id === falaAtual) aoTerminar(); };
    u.onend = seguir;
    u.onerror = seguir;
    utterAtual = u;
    sintese.speak(u);
  }

  // Fala a lista de frases `vezes` vezes, com uma pausa entre as rodadas, e para.
  function falar(frases, { vezes = REPETICOES } = {}) {
    parar();
    if (!disponivel || mudo) return;
    const lista = (Array.isArray(frases) ? frases : [frases]).filter(Boolean);
    if (!lista.length) return;
    const id = falaAtual;
    let rodada = 1, i = 0;

    function proxima() {
      if (id !== falaAtual) return;
      if (i < lista.length) {
        tocar(lista[i++], id, proxima);
      } else if (rodada < vezes) {
        rodada++;
        i = 0;
        timerPausa = setTimeout(proxima, PAUSA_ENTRE_MS);
      } else {
        utterAtual = null; // terminou: não repete mais
      }
    }
    proxima();
  }

  function definirMudo(valor) {
    mudo = !!valor;
    if (mudo) parar();
    gravarJSON(CHAVE_MUDO, mudo);
    if (aoMudar) aoMudar(mudo);
  }

  function definirVoz(nome) {
    const v = vozes.find((x) => x.name === nome);
    if (!v) return;
    voz = v;
    nomePreferido = nome;
    gravarJSON(CHAVE_VOZ, nome);
  }

  return {
    disponivel,
    get mudo() { return mudo; },
    get vozes() { return vozes; },
    get nomeVoz() { return voz ? voz.name : ''; },
    falar,
    parar,
    definirMudo,
    definirVoz,
    alternarMudo() { definirMudo(!mudo); return mudo; }
  };
}
