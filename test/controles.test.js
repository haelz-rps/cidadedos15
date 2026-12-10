import { test } from 'node:test';
import assert from 'node:assert/strict';
import { interpretarLinha } from '../js/controles/parser.js';
import { criarJoystick } from '../js/controles/joystick.js';

// ---------- Linhas vindas do Arduino ----------

test('lê as linhas do joystick no formato J,y,0,b', () => {
  assert.deepEqual(interpretarLinha('J,1,0,0'), { tipo: 'joystick', y: 1, b: 0 });
  assert.deepEqual(interpretarLinha('J,-1,0,1'), { tipo: 'joystick', y: -1, b: 1 });
  assert.deepEqual(interpretarLinha('J,0,0,0\r'), { tipo: 'joystick', y: 0, b: 0 }, 'aceita o \\r do println');
});

test('aceita palavras de depuração em qualquer caixa', () => {
  assert.deepEqual(interpretarLinha('next'), { tipo: 'comando', cmd: 'NEXT' });
  assert.deepEqual(interpretarLinha('  SELECT  '), { tipo: 'comando', cmd: 'SELECT' });
});

test('ignora linhas vazias, ruído e valores fora do protocolo', () => {
  for (const linha of ['', '   ', null, undefined, 'J,2,0,0', 'J,1,1,0', 'J,1,0', 'olá', 'J,1,0,0,extra']) {
    assert.equal(interpretarLinha(linha), null, JSON.stringify(linha));
  }
});

// ---------- Repetição e anti-repique ----------

function montar() {
  const cmds = [];
  const joy = criarJoystick({ atraso: 450, intervalo: 300, emitir: (c) => cmds.push(c) });
  return { joy, cmds };
}

test('↑ emite PREV e ↓ emite NEXT uma vez ao inclinar', () => {
  const { joy, cmds } = montar();
  joy.processar({ y: 1, b: 0 }, 0);
  joy.processar({ y: 0, b: 0 }, 100);
  joy.processar({ y: -1, b: 0 }, 200);
  joy.processar({ y: 0, b: 0 }, 300);
  joy.tique(5000);
  assert.deepEqual(cmds, ['PREV', 'NEXT']);
});

test('segurar repete depois do atraso, no intervalo', () => {
  const { joy, cmds } = montar();
  joy.processar({ y: -1, b: 0 }, 0);
  joy.tique(449);
  assert.equal(cmds.length, 1, 'antes do atraso não repete');
  joy.tique(450);
  joy.tique(750);
  joy.tique(1050);
  assert.deepEqual(cmds, ['NEXT', 'NEXT', 'NEXT', 'NEXT']);
  joy.processar({ y: 0, b: 0 }, 1100);
  joy.tique(5000);
  assert.equal(cmds.length, 4, 'soltar para a repetição');
});

test('botão emite SELECT só na borda de subida', () => {
  const { joy, cmds } = montar();
  joy.processar({ y: 0, b: 1 }, 0);
  joy.processar({ y: 0, b: 1 }, 50);  // continua apertado
  joy.processar({ y: 0, b: 0 }, 400);
  joy.processar({ y: 0, b: 1 }, 800);
  assert.deepEqual(cmds, ['SELECT', 'SELECT']);
});

test('anti-repique: dois apertos em menos de 200 ms contam como um', () => {
  const { joy, cmds } = montar();
  joy.processar({ y: 0, b: 1 }, 0);
  joy.processar({ y: 0, b: 0 }, 30);
  joy.processar({ y: 0, b: 1 }, 60);
  assert.deepEqual(cmds, ['SELECT']);
});
