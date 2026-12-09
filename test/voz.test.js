import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { criarVoz, escolherVoz, generoDaVoz, rotuloDaVoz, listarVozes } from '../js/audio/voz.js';

const VOZES = [
  { name: 'Microsoft Maria - Portuguese (Brazil)', lang: 'pt-BR' },
  { name: 'Microsoft Daniel - Portuguese (Brazil)', lang: 'pt-BR' },
  { name: 'Google português do Brasil', lang: 'pt-BR' },
  { name: 'Microsoft Francisca Online (Natural) - Portuguese (Brazil)', lang: 'pt-BR' },
  { name: 'Microsoft Antonio Online (Natural) - Portuguese (Brazil)', lang: 'pt-BR' },
  { name: 'Google US English', lang: 'en-US' }
];

// Sintetizador falso: cada speak "termina" no próximo microtask.
let faladas, canceladas;
beforeEach(() => {
  faladas = [];
  canceladas = 0;
  const fila = [];
  globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  globalThis.speechSynthesis = {
    getVoices: () => VOZES,
    addEventListener() {},
    cancel() { canceladas++; fila.length = 0; },
    speak(u) {
      faladas.push(u.text);
      fila.push(u);
      queueMicrotask(() => { if (fila.includes(u)) { fila.splice(fila.indexOf(u), 1); u.onend(); } });
    }
  };
  globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; } };
});
afterEach(() => {
  delete globalThis.speechSynthesis;
  delete globalThis.SpeechSynthesisUtterance;
  delete globalThis.localStorage;
});

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

test('gênero deduzido pelo nome', () => {
  assert.equal(generoDaVoz(VOZES[0]), 'mulher');
  assert.equal(generoDaVoz(VOZES[1]), 'homem');
  assert.equal(generoDaVoz(VOZES[3]), 'mulher');
  assert.equal(generoDaVoz(VOZES[4]), 'homem');
});

test('rótulos curtos para o seletor', () => {
  assert.equal(rotuloDaVoz(VOZES[3]), 'Francisca · mulher · IA');
  assert.equal(rotuloDaVoz(VOZES[4]), 'Antonio · homem · IA');
  assert.equal(rotuloDaVoz(VOZES[2]), 'Google · mulher · IA');
  assert.equal(rotuloDaVoz(VOZES[1]), 'Daniel · homem');
});

test('lista só vozes em português, neurais primeiro', () => {
  const l = listarVozes(VOZES);
  assert.equal(l.length, 5);
  assert.match(l[0].name, /Francisca/);
  assert.ok(!l.some((v) => v.lang === 'en-US'));
});

test('voz preferida é respeitada', () => {
  assert.match(escolherVoz(VOZES, VOZES[1].name).name, /Daniel/);
  assert.match(escolherVoz(VOZES, 'não existe').name, /Francisca/);
});

test('narração toca exatamente 2 vezes e para', async () => {
  const voz = criarVoz();
  voz.falar(['A.', 'B.']);
  await esperar(4000); // cobre a pausa entre as rodadas
  assert.deepEqual(faladas, ['A.', 'B.', 'A.', 'B.']);
  await esperar(2000);
  assert.equal(faladas.length, 4, 'não pode haver terceira rodada');
});

test('parar interrompe a repetição', async () => {
  const voz = criarVoz();
  voz.falar(['A.', 'B.']);
  await esperar(10);
  voz.parar();
  await esperar(2500);
  assert.deepEqual(faladas, ['A.', 'B.']);
});

test('silenciada não fala', async () => {
  const voz = criarVoz();
  voz.definirMudo(true);
  voz.falar(['A.']);
  await esperar(10);
  assert.deepEqual(faladas, []);
});

test('troca de voz fica salva', () => {
  const voz = criarVoz();
  voz.definirVoz(VOZES[4].name);
  assert.match(voz.nomeVoz, /Antonio/);
  const outra = criarVoz();
  assert.match(outra.nomeVoz, /Antonio/);
});
