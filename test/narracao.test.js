import { test } from 'node:test';
import assert from 'node:assert/strict';
import { falarDistancia, falarMinutos, cardeal, emVia, frasePasso, montarNarracao } from '../js/audio/narracao.js';
import { escolherVoz } from '../js/audio/voz.js';
import { passosDaResposta } from '../js/mapa/rota.js';

const LUGAR = { nome: 'Marco Zero', nota: 'Praça Rio Branco' };

test('distâncias e minutos por extenso', () => {
  assert.equal(falarDistancia(123), '120 metros');
  assert.equal(falarDistancia(3), '10 metros');
  assert.equal(falarDistancia(1000), '1 quilômetro');
  assert.equal(falarDistancia(1240), '1,2 quilômetros');
  assert.equal(falarMinutos(20), '1 minuto');
  assert.equal(falarMinutos(330), '6 minutos');
});

test('pontos cardeais', () => {
  assert.equal(cardeal(0), 'norte');
  assert.equal(cardeal(178), 'sul');
  assert.equal(cardeal(-90), 'oeste');
});

test('preposição da via', () => {
  assert.equal(emVia('Rua do Bom Jesus'), 'na Rua do Bom Jesus');
  assert.equal(emVia('Cais do Apolo'), 'no Cais do Apolo');
  assert.equal(emVia('Ruazinha'), 'em Ruazinha');
  assert.equal(emVia('Av. Alfredo Lisboa'), 'na Avenida Alfredo Lisboa');
});

test('frases de manobra', () => {
  assert.equal(
    frasePasso({ tipo: 'turn', modificador: 'left', rua: 'Rua do Bom Jesus' }, 80),
    'Vire à esquerda na Rua do Bom Jesus e siga por 80 metros.'
  );
  assert.equal(
    frasePasso({ tipo: 'depart', rua: '', bearing: 180 }, 50),
    'Comece caminhando para o sul, por 50 metros.'
  );
  assert.equal(frasePasso({ tipo: 'arrive' }, 0), null);
});

test('narração completa funde passos curtos e fecha com a chegada', () => {
  const rota = {
    dist: 420, seg: 360, estimada: false,
    passos: [
      { tipo: 'depart', rua: 'Cais do Apolo', bearing: 170, dist: 100 },
      { tipo: 'turn', modificador: 'right', rua: 'Rua do Bom Jesus', dist: 200 },
      { tipo: 'continue', modificador: 'straight', rua: '', dist: 5 }, // fundido
      { tipo: 'turn', modificador: 'left', rua: '', dist: 115 },
      { tipo: 'arrive', dist: 0 }
    ]
  };
  const f = montarNarracao(LUGAR, rota);
  assert.equal(f[0], 'Caminho até Marco Zero, Praça Rio Branco.');
  assert.equal(f[1], 'São cerca de 420 metros, 6 minutos a pé.');
  assert.equal(f[2], 'Comece caminhando para o sul no Cais do Apolo, por 100 metros.');
  assert.equal(f[3], 'Vire à direita na Rua do Bom Jesus e siga por 210 metros.');
  assert.equal(f[4], 'Vire à esquerda e siga por 120 metros.');
  assert.equal(f.at(-2), 'Você chegou em Marco Zero.');
});

test('sem roteamento online, avisa que é linha reta', () => {
  const f = montarNarracao(LUGAR, { dist: 300, seg: 250, estimada: true });
  assert.match(f.join(' '), /linha reta/);
});

test('extrai passos da resposta do OSRM', () => {
  const p = passosDaResposta({
    legs: [{ steps: [{ name: 'Rua X', distance: 10, maneuver: { type: 'depart', bearing_after: 90 } }] }]
  });
  assert.deepEqual(p, [{ tipo: 'depart', modificador: undefined, rua: 'Rua X', bearing: 90, dist: 10 }]);
});

test('prefere voz neural pt-BR', () => {
  const vozes = [
    { name: 'Microsoft Maria - Portuguese (Brazil)', lang: 'pt-BR' },
    { name: 'Google português do Brasil', lang: 'pt-BR' },
    { name: 'Microsoft Francisca Online (Natural) - Portuguese (Brazil)', lang: 'pt-BR' },
    { name: 'Google US English', lang: 'en-US' }
  ];
  assert.match(escolherVoz(vozes).name, /Francisca Online/);
  assert.match(escolherVoz(vozes.filter((v) => !/Online/.test(v.name))).name, /^Google português/);
  assert.equal(escolherVoz([{ name: 'X', lang: 'en-US' }]), null);
});
