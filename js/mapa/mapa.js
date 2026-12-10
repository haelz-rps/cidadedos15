// Criação do mapa e movimentos de câmera.
// O padding global desloca o "centro" para a área visível à direita do painel
// e acima da barra do joystick — todos os voos e enquadramentos o respeitam.

/* global maplibregl */

const ESTILO = 'https://tiles.openfreemap.org/styles/liberty';

export function criarMapa(idContainer, centro) {
  const map = new maplibregl.Map({
    container: idContainer,
    style: ESTILO,
    center: [centro.lon, centro.lat],
    zoom: 16, pitch: 58, bearing: -20, maxPitch: 80,
    antialias: true,
    attributionControl: { compact: true }
  });
  map.setPadding({ left: 362, bottom: 70, top: 20, right: 20 });
  return map;
}

export function criarCamera(map, lugares, obterTotem) {
  let giro = 0; // invalida o giro da apresentação se outro movimento começar
  const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');

  return {
    // Apresentação do lugar: aproxima em 3D e gira devagar em volta dele.
    apresentar(lugar, duracao) {
      const meu = ++giro;
      const chegada = Math.min(1300, duracao * 0.4);
      const inicio = -20;
      if (movimentoReduzido.matches) {
        map.jumpTo({ center: [lugar.lon, lugar.lat], zoom: 17.6, pitch: 60, bearing: inicio });
        return;
      }
      map.flyTo({ center: [lugar.lon, lugar.lat], zoom: 17.8, pitch: 65, bearing: inicio, duration: chegada });
      map.once('moveend', () => {
        if (meu !== giro) return;
        map.easeTo({ bearing: inicio + 50, duration: duracao - chegada, easing: (t) => t });
      });
    },

    pararApresentacao() {
      giro++;
      map.stop();
    },

    visaoGeral(duracao) {
      giro++;
      const t = obterTotem();
      const b = new maplibregl.LngLatBounds([t.lon, t.lat], [t.lon, t.lat]);
      lugares.forEach((l) => b.extend([l.lon, l.lat]));
      map.fitBounds(b, {
        padding: { top: 60, bottom: 40, left: 60, right: 60 },
        pitch: 55, bearing: -20, duration: duracao, maxZoom: 16.6
      });
    },

    voarPara(lugar) {
      giro++;
      map.flyTo({ center: [lugar.lon, lugar.lat], zoom: 17.1, pitch: 60, bearing: -20, duration: 1100 });
    },

    enquadrarRota(coords) {
      giro++;
      const b = new maplibregl.LngLatBounds();
      coords.forEach((c) => b.extend(c));
      map.fitBounds(b, {
        padding: { top: 60, bottom: 60, left: 60, right: 340 },
        maxZoom: 17.4, pitch: 52, bearing: -20, duration: 1100
      });
    }
  };
}
