// Conexão com o Arduino por Web Serial (Chrome/Edge).
// Protocolo do sketch (arduino/joystick.ino): linhas "J,y,0,b" a 115200 baud,
// enviadas só quando algo muda; palavras PREV/NEXT/SELECT servem para depurar.
// Em qualquer erro ou desconexão a porta é liberada e o botão volta — dá para
// reconectar sem recarregar a página.
//
// Detecção automática: o navegador lembra as portas já autorizadas neste site.
// Ao abrir a página, a primeira delas é conectada sozinha; e quando a placa é
// plugada de novo (evento "connect"), ela também reconecta sem clique. Só a
// primeira autorização exige o botão (ou a política do navegador, ver README).

import { interpretarLinha } from './parser.js';
import { criarJoystick } from './joystick.js';
import { TEMPOS } from '../config.js';

const BAUD = 115200;
const ESPERA_PLACA_MS = 1000; // a placa recém-plugada demora a aceitar o open()

// Fabricantes USB comuns em placas Arduino e clones: Arduino, CH340, FTDI, CP210x.
const FABRICANTES_ARDUINO = new Set([0x2341, 0x2a03, 0x1a86, 0x0403, 0x10c4]);

// Entre as portas conhecidas, prefere a de uma placa Arduino, depois qualquer
// porta USB (evita portas Bluetooth/COM internas quando a política libera todas).
export function escolherPorta(portas) {
  const info = (p) => (p.getInfo ? p.getInfo() : {});
  return portas.find((p) => FABRICANTES_ARDUINO.has(info(p).usbVendorId)) ||
    portas.find((p) => info(p).usbVendorId !== undefined) ||
    portas[0] || null;
}

export function instalarSerial({ botao, emitir, aoEstado }) {
  if (!('serial' in navigator)) {
    botao.disabled = true;
    botao.textContent = 'Joystick: use Chrome/Edge';
    return;
  }

  let conectado = false;

  async function abrir(porta, tentativas) {
    for (let t = 1; ; t++) {
      try {
        await porta.open({ baudRate: BAUD });
        return;
      } catch (err) {
        // InvalidStateError: a porta já está aberta (ex.: outra aba). Não adianta insistir.
        if (t >= tentativas || (err && err.name === 'InvalidStateError')) throw err;
        await new Promise((r) => setTimeout(r, ESPERA_PLACA_MS));
      }
    }
  }

  async function conectar(porta, { automatico = false } = {}) {
    if (conectado) return;
    conectado = true;
    let tiquer = 0;
    let leitor = null;
    let aberta = false;
    try {
      await abrir(porta, automatico ? 3 : 1);
      aberta = true;
      botao.textContent = 'Joystick conectado';
      botao.disabled = true;
      aoEstado(automatico ? 'Joystick detectado e conectado.' : 'Joystick conectado.');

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
          // Diagnóstico: cada linha crua do Arduino aparece no console (F12).
          console.log('[Arduino] recebido:', JSON.stringify(linha));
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
      aoEstado('Joystick desconectado. Plugue a placa de novo para reconectar.');
    } catch (err) {
      console.error('[Arduino] erro na serial:', err);
      if (aberta) {
        // Cabo puxado no meio da leitura: o evento "connect" reconecta quando voltar.
        aoEstado('Joystick desconectado. Plugue a placa de novo para reconectar.');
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
      try { if (aberta) await porta.close(); } catch (e) { /* porta já fechada */ }
      conectado = false;
      botao.disabled = false;
      botao.textContent = 'Conectar joystick';
    }
  }

  // Primeira autorização: o navegador só mostra a lista de portas após um clique.
  botao.addEventListener('click', async () => {
    let porta;
    try {
      porta = await navigator.serial.requestPort();
    } catch (err) {
      if (err && err.name === 'NotFoundError') aoEstado('Conexão cancelada: nenhuma porta foi escolhida.');
      else aoEstado('Não foi possível escolher a porta: ' + err.message);
      return;
    }
    conectar(porta);
  });

  // Placa plugada (ou replugada) com a página aberta: só portas já autorizadas chegam aqui.
  navigator.serial.addEventListener('connect', (e) => {
    console.log('[Arduino] placa plugada, conectando…');
    conectar(e.target, { automatico: true });
  });

  // Ao abrir a página: conecta sozinho se o navegador já conhece a placa.
  navigator.serial.getPorts().then((portas) => {
    const porta = escolherPorta(portas);
    if (porta) conectar(porta, { automatico: true });
    else console.log('[Arduino] nenhuma porta autorizada ainda: clique em Conectar joystick uma vez.');
  }).catch((err) => console.error('[Arduino] erro ao listar portas:', err));
}
