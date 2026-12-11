// Card da rota: abre na hora com estimativa + QR (que só depende dos pontos)
// e atualiza as métricas quando o roteamento online responde.

/* global qrcode */

import { formatarDistancia } from '../util/geo.js';
import { linkRota } from '../util/links.js';

const TEXTO_CALCULANDO = 'Calculando o caminho certinho…';
const TEXTO_ESTIMADA = 'Sem roteamento online — linha reta, só indica a direção.';

export function criarCardRota() {
  const card = document.getElementById('cardRota');
  const capa = document.getElementById('rcCapa');
  const nome = document.getElementById('rcNome');
  const onde = document.getElementById('rcOnde');
  const aviso = document.getElementById('rcAviso');
  const dist = document.getElementById('rcDist');
  const tempo = document.getElementById('rcTempo');
  const qrBox = document.getElementById('qrBox');
  const link = document.getElementById('rcLink'); // no celular, no lugar do QR

  function atualizarRota(rota, calculando) {
    dist.textContent = formatarDistancia(rota.dist);
    tempo.textContent = Math.max(1, Math.round(rota.seg / 60)) + ' min';
    if (calculando) {
      aviso.textContent = TEXTO_CALCULANDO;
      aviso.hidden = false;
    } else if (rota.estimada) {
      aviso.textContent = TEXTO_ESTIMADA;
      aviso.hidden = false;
    } else {
      aviso.hidden = true;
    }
  }

  return {
    abrir({ lugar, rota, foto, totem, calculando = false }) {
      nome.textContent = lugar.nome;
      onde.textContent = lugar.nota;
      capa.style.backgroundImage = foto ? 'url("' + foto + '")' : '';
      atualizarRota(rota, calculando);
      const url = linkRota(totem, lugar);
      link.href = url;

      try {
        const q = qrcode(0, 'M');
        q.addData(url);
        q.make();
        qrBox.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
      } catch (e) {
        qrBox.innerHTML = '';
        console.error('[QR] erro ao gerar:', e);
      }

      card.classList.add('aberto');
    },

    atualizarRota,

    fechar() {
      card.classList.remove('aberto');
    }
  };
}
