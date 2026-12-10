import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escolherPorta } from '../js/controles/serial.js';

// Porta falsa: só o getInfo() importa para a escolha.
const porta = (usbVendorId, nome) => ({ nome, getInfo: () => (usbVendorId === undefined ? {} : { usbVendorId }) });

test('sem portas autorizadas, não escolhe nenhuma', () => {
  assert.equal(escolherPorta([]), null);
});

test('prefere a placa Arduino (inclusive clone CH340) a outras portas USB', () => {
  const bluetooth = porta(undefined, 'bluetooth');
  const outroUsb = porta(0x1234, 'outro');
  const ch340 = porta(0x1a86, 'ch340');
  assert.equal(escolherPorta([bluetooth, outroUsb, ch340]).nome, 'ch340');
  assert.equal(escolherPorta([porta(0x2341, 'arduino'), outroUsb]).nome, 'arduino');
});

test('sem placa conhecida, prefere qualquer porta USB a uma porta COM interna', () => {
  assert.equal(escolherPorta([porta(undefined, 'com1'), porta(0x1234, 'usb')]).nome, 'usb');
});

test('só com portas sem informação USB, usa a primeira', () => {
  assert.equal(escolherPorta([porta(undefined, 'a'), porta(undefined, 'b')]).nome, 'a');
});
