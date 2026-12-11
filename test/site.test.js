// Confere o site de apresentação (site/): toda imagem, folha de estilo, script e
// módulo que ele usa precisa existir. Renomear uma foto de fotos/ sem atualizar o
// site deixaria um buraco na página; o teste acusa antes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const SITE = new URL('../site/', import.meta.url);
const ler = (nome) => readFileSync(new URL(nome, SITE), 'utf8');
const externo = (ref) => /^(https?:|mailto:|data:|#)/.test(ref);

// Cada padrão pode ter mais de um grupo (ex.: url com ou sem aspas): vale o que casou.
function referencias(texto, padrao) {
  return [...texto.matchAll(padrao)]
    .map((m) => m.slice(1).find((g) => g !== undefined).trim())
    .filter((ref) => !externo(ref));
}

function confere(arquivo, refs) {
  assert.ok(refs.length > 0, arquivo + ' não tem referências locais (o padrão de busca quebrou?)');
  for (const ref of refs) {
    const caminho = decodeURIComponent(ref.split(/[?#]/)[0]);
    assert.ok(existsSync(new URL(caminho, SITE)), arquivo + ' aponta para um arquivo que não existe: ' + ref);
  }
}

test('index.html: imagens, estilos, scripts e links locais existem', () => {
  confere('index.html', referencias(ler('index.html'), /\s(?:src|href)="([^"]+)"/g));
});

test('site.css: imagens de fundo existem', () => {
  // Com aspas, o nome pode ter parênteses: "fotos/... (2).jpeg".
  confere('site.css', referencias(ler('site.css'), /url\(\s*(?:"([^"]+)"|'([^']+)'|([^)"']+))\s*\)/g));
});

test('site.js: módulos importados e imagens existem', () => {
  const js = ler('site.js');
  confere('site.js', [
    ...referencias(js, /from '([^']+)'/g),
    ...referencias(js, /'(\.\.\/fotos\/[^']+)'/g)
  ]);
});
