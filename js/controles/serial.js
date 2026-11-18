// Conexão com o Arduino por Web Serial (Chrome/Edge).
// Protocolo do sketch (arduino/joystick.ino): linhas "J,y,0,b" a 115200 baud,
// enviadas só quando algo muda; palavras PREV/NEXT/SELECT servem para depurar.
// Em qualquer erro ou desconexão a porta é liberada e o botão volta — dá para
// reconectar sem recarregar a página.

import { interpretarLinha } from './parser.js';
import { criarJoystick } from './joystick.js';
import { TEMPOS } from '../config.js';

const BAUD = 115200;

export function instalarSerial({ botao, emitir, aoEstado }) {
  if (!('serial' in navigator)) {
    botao.disabled = true;
    botao.textContent = 'Joystick: use Chrome/Edge';
    return;
  }

  botao.addEventListener('click', async () => {
    let tiquer = 0;
    let porta = null;
    let leitor = null;
    try {
      porta = await navigator.serial.requestPort();
      await porta.open({ baudRate: BAUD });
      botao.textContent = 'Joystick conectado';
      botao.disabled = true;
      aoEstado('Joystick conectado.');

      const joy = criarJoystick({
        atraso: TEMPOS.repeticaoAtraso,
        intervalo: TEMPOS.repeticaoIntervalo,
        emitir
      });
      tiquer = setInterval(() => joy.tique(performance.now()), 50);

      leitor = porta.readable.pipeThrough(new TextDecoderStream()).getReader();
      let buf = '';
      for (;;) {
        const { value, done } = await leitor.read();
        if (done) break;
        buf += value;
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const linha = buf.slice(0, i);
          buf = buf.slice(i + 1);
          try {
            const ev = interpretarLinha(linha);
            if (!ev) continue;
            if (ev.tipo === 'joystick') joy.processar(ev, performance.now());
            else emitir(ev.cmd);
          } catch (e) {
            // Um comando que falhou não pode derrubar o loop de leitura.
            console.error('[Arduino] erro ao tratar comando:', e);
          }
        }
      }
      aoEstado('Joystick desconectado. Clique em Conectar joystick para ligar de novo.');
    } catch (err) {
      console.error('[Arduino] erro na serial:', err);
      if (err && err.name === 'NotFoundError') {
        aoEstado('Conexão cancelada: nenhuma porta foi escolhida.');
      } else {
        aoEstado('Não foi possível ler o joystick: ' + err.message +
          '. Feche o Monitor Serial do Arduino IDE e outras abas que usem a placa, e tente de novo.');
      }
    } finally {
      if (tiquer) clearInterval(tiquer);
      try {
        if (leitor) {
          await leitor.cancel().catch(() => {});
          leitor.releaseLock();
        }
      } catch (e) { /* leitor já liberado */ }
      try { if (porta) await porta.close(); } catch (e) { /* porta já fechada */ }
      botao.disabled = false;
      botao.textContent = 'Conectar joystick';
    }
  });
}
