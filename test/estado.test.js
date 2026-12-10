import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarEstado } from '../js/estado.js';

test('começa na visão geral com o primeiro lugar', () => {
  const e = criarEstado(5);
  assert.equal(e.modo, 'visao');
  assert.equal(e.selecao, 0);
});

test('NEXT e PREV andam em círculo pela lista', () => {
  const e = criarEstado(3);
  assert.deepEqual(e.aplicar('PREV'), [{ tipo: 'selecionar', indice: 2 }]);
  assert.deepEqual(e.aplicar('NEXT'), [{ tipo: 'selecionar', indice: 0 }]);
  e.aplicar('NEXT');
  e.aplicar('NEXT');
  assert.deepEqual(e.aplicar('NEXT'), [{ tipo: 'selecionar', indice: 0 }]);
});

test('SELECT abre a rota e SELECT de novo volta à visão geral', () => {
  const e = criarEstado(5);
  e.aplicar('NEXT');
  assert.deepEqual(e.aplicar('SELECT'), [{ tipo: 'abrirRota', indice: 1 }]);
  assert.equal(e.modo, 'rota');
  assert.deepEqual(e.aplicar('SELECT'), [{ tipo: 'fecharRota' }, { tipo: 'visaoGeral' }]);
  assert.equal(e.modo, 'visao');
  assert.equal(e.selecao, 1, 'voltar não perde o lugar escolhido');
});

test('com a rota aberta, NEXT/PREV fecham e já trocam de lugar', () => {
  const e = criarEstado(5);
  e.aplicar('SELECT');
  assert.deepEqual(e.aplicar('NEXT'), [{ tipo: 'fecharRota' }, { tipo: 'selecionar', indice: 1 }]);
  assert.equal(e.modo, 'visao');
  e.aplicar('SELECT');
  assert.deepEqual(e.aplicar('PREV'), [{ tipo: 'fecharRota' }, { tipo: 'selecionar', indice: 0 }]);
});

test('INATIVIDADE reenquadra na visão geral e fecha a rota se aberta', () => {
  const e = criarEstado(5);
  assert.deepEqual(e.aplicar('INATIVIDADE'), [{ tipo: 'visaoGeral' }]);
  e.aplicar('SELECT');
  assert.deepEqual(e.aplicar('INATIVIDADE'), [{ tipo: 'fecharRota' }, { tipo: 'visaoGeral' }]);
  assert.equal(e.modo, 'visao');
});

test('selecionar (clique direto) fecha a rota aberta antes de focar o lugar', () => {
  const e = criarEstado(5);
  assert.deepEqual(e.selecionar(3), [{ tipo: 'selecionar', indice: 3 }]);
  e.aplicar('SELECT');
  assert.deepEqual(e.selecionar(4), [{ tipo: 'fecharRota' }, { tipo: 'selecionar', indice: 4 }]);
  assert.equal(e.modo, 'visao');
});

test('comando desconhecido não faz nada', () => {
  const e = criarEstado(5);
  assert.deepEqual(e.aplicar('PULAR'), []);
  e.aplicar('SELECT');
  assert.deepEqual(e.aplicar('PULAR'), []);
  assert.equal(e.modo, 'rota');
});
