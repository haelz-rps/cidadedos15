// Converte eventos de joystick em comandos, com borda de subida para o botão
// e repetição por software para cima/baixo (o Arduino só transmite mudanças).
// Puro: o chamador fornece o relógio (t em ms) e chama tique() periodicamente.

const CMD_POR_Y = { 1: 'PREV', '-1': 'NEXT' };

export function criarJoystick({ atraso, intervalo, emitir, antiRepique = 200 }) {
  let yAtual = 0;
  let bAnterior = 0;
  let proximaRepeticao = Infinity;
  let tUltimoSelect = -Infinity;

  function emitirDirecao() {
    emitir(CMD_POR_Y[yAtual]);
  }

  return {
    processar(ev, t) {
      // Anti-repique: o sketch manda o botão cru; bordas de subida muito
      // próximas são vibração mecânica da chave, não um segundo aperto.
      if (ev.b === 1 && bAnterior === 0 && t - tUltimoSelect >= antiRepique) {
        tUltimoSelect = t;
        emitir('SELECT');
      }
      bAnterior = ev.b;

      if (ev.y !== yAtual) {
        yAtual = ev.y;
        if (yAtual === 0) {
          proximaRepeticao = Infinity;
        } else {
          emitirDirecao();
          proximaRepeticao = t + atraso;
        }
      }
    },

    tique(t) {
      while (yAtual !== 0 && t >= proximaRepeticao) {
        emitirDirecao();
        proximaRepeticao += intervalo;
      }
    }
  };
}
