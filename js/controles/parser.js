// Interpreta uma linha vinda da serial do Arduino.
// Formato do sketch: "J,y,0,b" com y em {1,0,-1} e b em {0,1}.
// Palavras soltas (PREV/NEXT/SELECT) são aceitas para depuração pelo monitor serial.

const COMANDOS = new Set(['PREV', 'NEXT', 'SELECT']);

export function interpretarLinha(linha) {
  const limpa = String(linha ?? '').trim();
  if (!limpa) return null;

  const m = /^J,(-?1|0),0,(0|1)$/.exec(limpa);
  if (m) return { tipo: 'joystick', y: Number(m[1]), b: Number(m[2]) };

  const palavra = limpa.toUpperCase();
  if (COMANDOS.has(palavra)) return { tipo: 'comando', cmd: palavra };

  return null;
}
