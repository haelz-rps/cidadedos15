// Confere os dados de js/config.js: um erro de digitação aqui só apareceria
// na frente do totem (pino no mar, foto que não carrega, tempo trocado).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { LUGARES, TEMPOS, IMAGENS_DESCANSO, TOTEM } from '../js/config.js';

const RAIZ = new URL('../', import.meta.url);
// Bairro do Recife (Recife Antigo), com folga de algumas quadras.
const BAIRRO = { oeste: -34.8770, leste: -34.8650, sul: -8.0680, norte: -8.0500 };
const dentro = (p) => p.lon >= BAIRRO.oeste && p.lon <= BAIRRO.leste && p.lat >= BAIRRO.sul && p.lat <= BAIRRO.norte;

test('cada lugar tem id, nome, nota, coordenadas e títulos da Wikipédia', () => {
  for (const l of LUGARES) {
    assert.match(l.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, 'id em minúsculas-com-hífen: ' + l.id);
    assert.ok(l.nome && l.nome.trim(), 'nome vazio em ' + l.id);
    assert.ok(l.nota && l.nota.trim(), 'nota vazia em ' + l.id);
    assert.ok(Number.isFinite(l.lon) && Number.isFinite(l.lat), 'coordenada inválida em ' + l.id);
    assert.ok(Array.isArray(l.wiki) && l.wiki.length > 0, 'sem títulos da Wikipédia em ' + l.id);
  }
});

test('ids e nomes não se repetem', () => {
  assert.equal(new Set(LUGARES.map((l) => l.id)).size, LUGARES.length);
  assert.equal(new Set(LUGARES.map((l) => l.nome)).size, LUGARES.length);
});

test('todos os lugares (e o totem) ficam no Recife Antigo', () => {
  for (const l of LUGARES) {
    assert.ok(dentro(l), l.id + ' está fora do bairro: ' + l.lat + ', ' + l.lon + ' (lon e lat trocados?)');
  }
  assert.ok(dentro(TOTEM), 'totem fora do bairro');
});

test('lugares diferentes não ficam no mesmo ponto (pinos sobrepostos)', () => {
  for (let i = 0; i < LUGARES.length; i++) {
    for (let j = i + 1; j < LUGARES.length; j++) {
      const a = LUGARES[i], b = LUGARES[j];
      assert.ok(a.lon !== b.lon || a.lat !== b.lat, a.id + ' e ' + b.id + ' têm a mesma coordenada');
    }
  }
});

test('cabe uma letra por lugar (A a Z)', () => {
  assert.ok(LUGARES.length >= 1 && LUGARES.length <= 26);
});

test('fotos locais em assets/img têm o nome de um lugar', () => {
  const ids = new Set(LUGARES.map((l) => l.id));
  const fotos = readdirSync(new URL('assets/img/', RAIZ)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  for (const f of fotos) {
    assert.match(f, /\.jpg$/, f + ': o app só procura <id>.jpg (minúsculo)');
    assert.ok(ids.has(f.replace(/\.jpg$/, '')), f + ' não corresponde a nenhum id de lugar');
  }
});

test('as imagens do papel de parede existem', () => {
  assert.ok(IMAGENS_DESCANSO.length > 0);
  for (const caminho of IMAGENS_DESCANSO) {
    assert.ok(existsSync(new URL(caminho, RAIZ)), 'não encontrada: ' + caminho);
  }
});

test('tempos fazem sentido juntos', () => {
  for (const [nome, ms] of Object.entries(TEMPOS)) {
    assert.ok(Number.isFinite(ms) && ms >= 0, nome + ' inválido');
  }
  assert.ok(TEMPOS.descansoMs > TEMPOS.inatividadeMs,
    'a tela inicial deve voltar depois do reenquadramento (descansoMs > inatividadeMs)');
  assert.ok(TEMPOS.repeticaoIntervalo > 0 && TEMPOS.repeticaoAtraso >= TEMPOS.repeticaoIntervalo);
});

test('o totem é fixo no CESAR Brum e não pode ser alterado', () => {
  assert.deepEqual({ ...TOTEM }, { lon: -34.8720, lat: -8.0598 });
  assert.ok(Object.isFrozen(TOTEM), 'TOTEM deve ser congelado (Object.freeze)');
});
