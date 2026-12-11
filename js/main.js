// Integração do totem: estado + mapa + UI + controles.
// O painel, o card e o QR funcionam mesmo sem o mapa (que pode falhar sem rede);
// toda operação de mapa é condicionada a mapaPronto.

import { LUGARES, TOTEM, TEMPOS, IMAGENS_DESCANSO, MUSICA_DESCANSO, VOLUME_MUSICA } from './config.js';
import { criarEstado } from './estado.js';
import { criarMapa, criarCamera } from './mapa/mapa.js';
import { melhorarEstilo } from './mapa/estilo.js';
import { criarMarcadores } from './mapa/marcadores.js';
import { prepararCamadas, buscarRota, rotaFallback, definirRota, limparRota, animarRota } from './mapa/rota.js';
import { criarPainel } from './ui/painel.js';
import { criarCardRota } from './ui/cardRota.js';
import { criarApresentacao } from './ui/apresentacao.js';
import { resolverFoto } from './ui/fotos.js';
import { piscarGlifo } from './ui/feedback.js';
import { criarDescanso } from './ui/descanso.js';
import { instalarTeclado } from './controles/teclado.js';
import { instalarSerial } from './controles/serial.js';
import { criarVoz, rotuloDaVoz } from './audio/voz.js';
import { montarNarracao } from './audio/narracao.js';
import { criarMusica } from './audio/musica.js';

// ---------- Estado e dados ----------
const estado = criarEstado(LUGARES.length);
const totem = TOTEM; // fixo no CESAR Brum (ver config.js)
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
const apresentacao = criarApresentacao();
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
// Sem a biblioteca do mapa (CDN fora do ar ao ligar o totem), map fica null e
// o resto segue: lista, card, QR, teclado e joystick não dependem dele.
const map = typeof maplibregl !== 'undefined' ? criarMapa('map', totem) : null;
const camera = map ? criarCamera(map, LUGARES, () => totem) : null;

map?.on('load', () => {
  mapaPronto = true;
  melhorarEstilo(map);
  prepararCamadas(map);

  marcadores = criarMarcadores(map, {
    lugares: LUGARES,
    totem,
    aoClicarLugar: (i) => selecionarDireto(i)
  });

  marcadores.atualizarSelecao(estado.selecao);
  fotos.forEach((url, i) => { if (url) marcadores.definirFoto(i, url); });
  camera.visaoGeral(0);
  statusAcessivel('Mapa pronto. Use o joystick ou as setas para escolher um lugar.');
});

let avisouErroMapa = false;
function avisarSemMapa(motivo) {
  if (avisouErroMapa || mapaPronto) return;
  avisouErroMapa = true;
  mostrarAviso('Não consegui carregar o mapa (' + motivo + '). ' +
    'A lista, as distâncias e o QR code continuam funcionando.');
  statusAcessivel('Não consegui carregar o mapa. A lista e o QR code continuam funcionando.');
}
map?.on('error', (e) => avisarSemMapa((e && e.error && e.error.message) || 'erro de rede'));
if (!map) avisarSemMapa('sem internet');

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
      encerrarApresentacao();
      cardRota.fechar();
      if (mapaPronto) limparRota(map, marcadores && marcadores.caminhante);
    } else if (ef.tipo === 'visaoGeral') {
      if (mapaPronto) camera.visaoGeral(1200);
    }
  }
}

// ---------- Apresentação do lugar ----------
// Enquanto a câmera gira em volta do lugar, a rota já está sendo calculada:
// a apresentação esconde a espera do OSRM. O botão pula direto para o caminho.
let pularApresentacao = null;

function apresentarLugar(i) {
  const l = LUGARES[i];
  const duracao = TEMPOS.apresentacaoMs;
  apresentacao.mostrar({ lugar: l, letra: String.fromCharCode(65 + i), foto: fotos[i], duracao });
  camera.apresentar(l, duracao);
  statusAcessivel(l.nome + ', ' + l.nota + '. Aperte o botão para ir direto ao caminho.');
  return new Promise((resolver) => {
    const timer = setTimeout(fim, duracao);
    function fim() {
      clearTimeout(timer);
      pularApresentacao = null;
      apresentacao.esconder();
      resolver();
    }
    pularApresentacao = fim;
  });
}

function encerrarApresentacao() {
  if (!pularApresentacao) return;
  pularApresentacao();
  if (mapaPronto) camera.pararApresentacao();
}

async function abrirRota(i) {
  const l = LUGARES[i];
  const meu = ++pedido;

  // A busca começa já, em paralelo com a apresentação.
  const estimativa = rotaFallback(totem, l);
  const buscando = buscarRota(totem, l, 5000).catch(() => estimativa);

  if (mapaPronto && TEMPOS.apresentacaoMs > 0) {
    await apresentarLugar(i);
    if (meu !== pedido) return; // trocou de lugar ou voltou durante a apresentação
  }

  // O card abre com a estimativa e o QR (que só dependem dos dois pontos).
  cardRota.abrir({ lugar: l, rota: estimativa, foto: fotos[i], totem, calculando: true });
  statusAcessivel('Calculando o caminho até ' + l.nome + '…');

  const rota = await buscando;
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

// ---------- Papel de parede ----------
// A música respeita o botão de silenciar (🔇) da barra inferior.
const musica = criarMusica({ src: MUSICA_DESCANSO, volume: VOLUME_MUSICA, estaMudo: () => voz.mudo });
const descanso = criarDescanso({
  imagens: IMAGENS_DESCANSO,
  trocaMs: TEMPOS.descansoTrocaMs,
  aoIniciar: () => musica.tocar(),
  aoAcordar: () => {
    musica.parar();
    reiniciarInatividade();
    statusAcessivel('Use o joystick ou as setas para escolher um lugar.');
  }
});

// Qualquer toque, clique, rolagem ou tecla conta como interação. Com o papel de
// parede na tela, a tecla só acorda o totem (não troca o lugar nem a voz).
['pointerdown', 'wheel', 'touchstart'].forEach((tipo) => {
  document.addEventListener(tipo, () => { if (!descanso.ativo) reiniciarInatividade(); },
    { capture: true, passive: true });
});
document.addEventListener('keydown', (e) => {
  if (descanso.ativo) {
    e.preventDefault();
    e.stopImmediatePropagation();
    descanso.acordar();
    return;
  }
  reiniciarInatividade();
}, { capture: true });

// ---------- Comandos ----------
let timerInatividade = 0;
let timerDescanso = 0;
// Para testar: http://localhost:3000/?descanso=10 abre o papel de parede após 10 s.
const esperaDescansoMs = (Number(new URLSearchParams(location.search).get('descanso')) * 1000) || TEMPOS.descansoMs;
function reiniciarInatividade() {
  clearTimeout(timerInatividade);
  timerInatividade = setTimeout(() => {
    aplicarEfeitos(estado.aplicar('INATIVIDADE'));
  }, TEMPOS.inatividadeMs);
  clearTimeout(timerDescanso);
  timerDescanso = setTimeout(() => {
    voz.parar();
    descanso.iniciar();
  }, esperaDescansoMs);
}

function emitir(cmd) {
  // Com o papel de parede na tela, o primeiro comando do joystick só acorda o totem.
  if (descanso.ativo) { descanso.acordar(); return; }
  console.log('[Comando]', cmd); // diagnóstico: o que de fato move o site
  piscarGlifo(cmd);
  reiniciarInatividade();
  // Durante a apresentação, o botão pula para o caminho (em vez de voltar).
  if (cmd === 'SELECT' && pularApresentacao) { encerrarApresentacao(); return; }
  aplicarEfeitos(estado.aplicar(cmd));
}

// Depois de um clique ou toque num botão ou no seletor de voz, o foco sai dele:
// senão o Enter acionaria o botão de novo e as setas trocariam a voz, em vez de
// mexer na lista. Quem navega só pelo teclado (Tab) mantém o foco normal.
let ultimoFoiPonteiro = false;
document.addEventListener('pointerdown', () => { ultimoFoiPonteiro = true; }, { capture: true });
document.addEventListener('keydown', () => { ultimoFoiPonteiro = false; }, { capture: true });
// No seletor, só depois de escolher (o clique nele serve para abrir a lista).
for (const [tipo, seletor] of [['click', 'button'], ['change', 'select']]) {
  document.addEventListener(tipo, (e) => {
    const alvo = e.target.closest && e.target.closest(seletor);
    if (alvo && ultimoFoiPonteiro) alvo.blur();
  });
}

// Toque (celular): a faixa da apresentação pula para o caminho e o "Voltar" do
// card faz o mesmo que apertar o botão do joystick de novo.
document.getElementById('apresentacao').addEventListener('click', () => {
  if (pularApresentacao) emitir('SELECT');
});
document.getElementById('rcVoltar').addEventListener('click', () => {
  if (estado.modo === 'rota') emitir('SELECT');
});

instalarTeclado(emitir, map);
instalarSerial({
  botao: document.getElementById('btnSerial'),
  emitir,
  aoEstado: (texto) => { statusAcessivel(texto); mostrarAviso(texto, 8000); }
});
reiniciarInatividade();
descanso.iniciar(); // o totem abre na tela inicial (papel de parede)
