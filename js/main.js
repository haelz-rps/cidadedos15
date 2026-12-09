// Integração do totem: estado + mapa + UI + controles.
// O painel, o card e o QR funcionam mesmo sem o mapa (que pode falhar sem rede);
// toda operação de mapa é condicionada a mapaPronto.

import { LUGARES, TOTEM_PADRAO, ENDERECO_TOTEM, CHAVE_TOTEM, TEMPOS, TEXTO_ORIGEM } from './config.js';
import { criarEstado } from './estado.js';
import { lerJSON, gravarJSON } from './util/armazenamento.js';
import { criarMapa, criarCamera } from './mapa/mapa.js';
import { melhorarEstilo } from './mapa/estilo.js';
import { criarMarcadores } from './mapa/marcadores.js';
import { prepararCamadas, buscarRota, rotaFallback, definirRota, limparRota, animarRota } from './mapa/rota.js';
import { criarPainel } from './ui/painel.js';
import { criarCardRota } from './ui/cardRota.js';
import { resolverFoto } from './ui/fotos.js';
import { piscarGlifo } from './ui/feedback.js';
import { instalarTeclado } from './controles/teclado.js';
import { instalarSerial } from './controles/serial.js';
import { criarVoz, rotuloDaVoz } from './audio/voz.js';
import { montarNarracao } from './audio/narracao.js';

// ---------- Estado e dados ----------
const estado = criarEstado(LUGARES.length);
let totem = lerJSON(CHAVE_TOTEM) ?? { ...TOTEM_PADRAO, origem: 'estimada' };
if (!isFinite(totem.lon) || !isFinite(totem.lat)) totem = { ...TOTEM_PADRAO, origem: 'estimada' };
const fotos = new Array(LUGARES.length).fill(null);
let pedido = 0;        // invalida rotas que chegam depois de o usuário mudar de ideia
let mapaPronto = false;

function statusAcessivel(texto) {
  document.getElementById('status').textContent = texto;
}

let timerAviso = 0;
function mostrarAviso(texto, duracaoMs) {
  const el = document.getElementById('avisoApp');
  el.textContent = texto;
  el.hidden = false;
  clearTimeout(timerAviso);
  if (duracaoMs) timerAviso = setTimeout(() => { el.hidden = true; }, duracaoMs);
}

function infoTotem() {
  // O chip público mostra só o texto aprovado; a origem da posição vai para
  // o title (depuração) e para a região de status acessível.
  const el = document.getElementById('totemInfo');
  el.innerHTML = 'Você está aqui: <strong>CESAR, Prédio Brum</strong>';
  el.parentElement.title = TEXTO_ORIGEM[totem.origem] || '';
}

// ---------- Voz (narração do caminho) ----------
const btnVoz = document.getElementById('btnVoz');
function mostrarEstadoVoz(mudo) {
  btnVoz.setAttribute('aria-pressed', String(mudo));
  btnVoz.querySelector('.voz-icone').textContent = mudo ? '🔇' : '🔊';
  btnVoz.querySelector('.voz-texto').textContent = mudo ? 'Voz silenciada' : 'Voz ligada';
}
const caixaVoz = document.getElementById('caixaVoz');
const selVoz = document.getElementById('selVoz');

// Preenche o seletor com as vozes em português (a lista chega assíncrona).
function listarVozesNaTela(vozes, atual) {
  selVoz.innerHTML = '';
  for (const v of vozes) {
    const op = document.createElement('option');
    op.value = v.name;
    op.textContent = rotuloDaVoz(v);
    op.title = v.name;
    if (atual && v.name === atual.name) op.selected = true;
    selVoz.appendChild(op);
  }
  caixaVoz.hidden = vozes.length < 2; // com uma voz só não há o que escolher
}

const voz = criarVoz({
  aoMudar: (mudo) => {
    mostrarEstadoVoz(mudo);
    statusAcessivel(mudo ? 'Voz silenciada.' : 'Voz ligada.');
  },
  aoListar: listarVozesNaTela
});
if (voz.disponivel) {
  mostrarEstadoVoz(voz.mudo);
  btnVoz.addEventListener('click', () => voz.alternarMudo());
  selVoz.addEventListener('change', () => {
    voz.definirVoz(selVoz.value);
    const nome = rotuloDaVoz(voz.vozes.find((v) => v.name === selVoz.value) || {}).split(' · ')[0];
    voz.falar('Olá! Eu sou a voz ' + nome + '.', { vezes: 1 }); // amostra, uma vez só
    statusAcessivel('Voz trocada para ' + nome + '.');
  });
  // Setas dentro do seletor trocam a voz, não o lugar do mapa.
  selVoz.addEventListener('keydown', (e) => e.stopPropagation());
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) voz.alternarMudo();
  });
} else {
  btnVoz.hidden = true; // navegador sem síntese de voz
  caixaVoz.hidden = true;
}

// ---------- UI (independente do mapa) ----------
const cardRota = criarCardRota();
const painel = criarPainel({
  lugares: LUGARES,
  totem,
  aoEscolher: (i) => {
    if (estado.modo === 'visao' && estado.selecao === i) { emitir('SELECT'); return; }
    selecionarDireto(i);
  }
});

let marcadores = null;

painel.atualizarSelecao(estado.selecao);
infoTotem();
statusAcessivel('Use o joystick ou as setas para escolher um lugar.');

LUGARES.forEach((l, i) => {
  resolverFoto(l).then((url) => {
    if (!url) return;
    fotos[i] = url;
    painel.definirFoto(i, url);
    if (marcadores) marcadores.definirFoto(i, url);
  });
});

// ---------- Mapa ----------
const map = criarMapa('map', totem);
const camera = criarCamera(map, LUGARES, () => totem);

map.on('load', () => {
  mapaPronto = true;
  melhorarEstilo(map);
  prepararCamadas(map);

  marcadores = criarMarcadores(map, {
    lugares: LUGARES,
    totem,
    aoClicarLugar: (i) => selecionarDireto(i),
    aoArrastarTotem: (pos) => {
      totem = { ...pos, origem: 'ajustada' };
      gravarJSON(CHAVE_TOTEM, totem);
      if (estado.modo === 'rota') aplicarEfeitos(estado.aplicar('SELECT')); // a origem mudou
      painel.atualizarDistancias(totem);
      infoTotem();
      statusAcessivel('Totem reposicionado. Escolha um lugar para ver o caminho.');
    }
  });

  marcadores.atualizarSelecao(estado.selecao);
  fotos.forEach((url, i) => { if (url) marcadores.definirFoto(i, url); });
  camera.visaoGeral(0);
  statusAcessivel('Mapa pronto. Use o joystick ou as setas para escolher um lugar.');

  if (totem.origem === 'estimada') geocodificarTotem();
});

let avisouErroMapa = false;
map.on('error', (e) => {
  if (avisouErroMapa || mapaPronto) return;
  avisouErroMapa = true;
  const motivo = (e && e.error && e.error.message) || 'erro de rede';
  mostrarAviso('Não consegui carregar o mapa (' + motivo + '). ' +
    'A lista, as distâncias e o QR code continuam funcionando.');
  statusAcessivel('Não consegui carregar o mapa. A lista e o QR code continuam funcionando.');
});

// Acha o endereço da CESAR School uma vez (Nominatim); falhou, fica a estimativa.
async function geocodificarTotem() {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 6000);
  try {
    const url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br' +
      '&viewbox=-34.885,-8.050,-34.860,-8.070&bounded=1&q=' + encodeURIComponent(ENDERECO_TOTEM);
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) return;
    const j = await r.json();
    if (!j.length) return;
    totem = { lon: parseFloat(j[0].lon), lat: parseFloat(j[0].lat), origem: 'endereco' };
    gravarJSON(CHAVE_TOTEM, totem);
    if (marcadores) marcadores.moverTotem(totem);
    painel.atualizarDistancias(totem);
    infoTotem();
    if (estado.modo === 'visao' && mapaPronto) camera.visaoGeral(1200);
  } catch (e) { /* sem rede ou sem resultado: fica a estimativa */ }
  finally { clearTimeout(timer); }
}

// ---------- Efeitos da máquina de estados ----------
function selecionarDireto(i) {
  reiniciarInatividade();
  aplicarEfeitos(estado.selecionar(i));
}

function aplicarEfeitos(efeitos) {
  for (const ef of efeitos) {
    if (ef.tipo === 'selecionar') {
      voz.parar();
      painel.atualizarSelecao(ef.indice);
      if (marcadores) marcadores.atualizarSelecao(ef.indice);
      if (mapaPronto) {
        limparRota(map, marcadores && marcadores.caminhante);
        camera.voarPara(LUGARES[ef.indice]);
      }
      const l = LUGARES[ef.indice];
      statusAcessivel(l.nome + ', ' + l.nota + '. Aperte o botão para ver o caminho.');
    } else if (ef.tipo === 'abrirRota') {
      abrirRota(ef.indice);
    } else if (ef.tipo === 'fecharRota') {
      pedido++;
      voz.parar();
      cardRota.fechar();
      if (mapaPronto) limparRota(map, marcadores && marcadores.caminhante);
    } else if (ef.tipo === 'visaoGeral') {
      if (mapaPronto) camera.visaoGeral(1200);
    }
  }
}

async function abrirRota(i) {
  const l = LUGARES[i];
  const meu = ++pedido;

  // O card abre na hora: o QR e a estimativa só dependem dos dois pontos.
  const estimativa = rotaFallback(totem, l);
  cardRota.abrir({ lugar: l, rota: estimativa, foto: fotos[i], totem, calculando: true });
  statusAcessivel('Calculando o caminho até ' + l.nome + '…');

  let rota;
  try {
    rota = await buscarRota(totem, l, 5000);
  } catch (e) {
    rota = estimativa;
  }
  if (meu !== pedido) return; // o usuário já mudou de ideia

  cardRota.atualizarRota(rota, false);
  voz.falar(montarNarracao(l, rota));

  if (!mapaPronto || !marcadores) {
    statusAcessivel(l.nome + ': ' + Math.round(rota.dist) + ' metros a pé. ' +
      'Leve a rota no celular pelo QR code. Aperte o botão de novo para voltar.');
    return;
  }

  definirRota(map, rota.coords);
  camera.enquadrarRota(rota.coords);

  const aoChegar = () => {
    statusAcessivel(rota.estimada
      ? l.nome + ': sem roteamento online, a linha é reta e só indica a direção.'
      : 'Chegou em ' + l.nome + ': ' + Math.round(rota.dist) + ' metros a pé. Aperte o botão de novo para voltar.');
  };
  setTimeout(() => {
    if (meu === pedido) animarRota(map, marcadores.caminhante, rota.coords, aoChegar);
  }, 700);
}

// ---------- Comandos ----------
let timerInatividade = 0;
function reiniciarInatividade() {
  clearTimeout(timerInatividade);
  timerInatividade = setTimeout(() => {
    aplicarEfeitos(estado.aplicar('INATIVIDADE'));
  }, TEMPOS.inatividadeMs);
}

function emitir(cmd) {
  piscarGlifo(cmd);
  reiniciarInatividade();
  aplicarEfeitos(estado.aplicar(cmd));
}

instalarTeclado(emitir, map);
instalarSerial({
  botao: document.getElementById('btnSerial'),
  emitir,
  aoEstado: (texto) => { statusAcessivel(texto); mostrarAviso(texto, 8000); }
});
reiniciarInatividade();
