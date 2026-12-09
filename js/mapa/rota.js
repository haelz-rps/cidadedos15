// Rota a pé: busca no OSRM público, camadas da linha e animação de revelação.
// rotaFallback é pura (roda em Node); o resto só é chamado no navegador.

import { distancia } from '../util/geo.js';

const OSRM = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/';
const AZUL = '#1a73e8';
const VELOCIDADE_PE = 1.17; // m/s, para estimar o tempo quando o OSRM não responde

let animacao = 0;

export function rotaFallback(origem, destino) {
  const dist = distancia(origem, destino);
  return {
    coords: [[origem.lon, origem.lat], [destino.lon, destino.lat]],
    dist,
    seg: dist / VELOCIDADE_PE,
    estimada: true
  };
}

export async function buscarRota(origem, destino, timeoutMs = 9000) {
  const url = OSRM + origem.lon + ',' + origem.lat + ';' + destino.lon + ',' + destino.lat +
    '?overview=full&geometries=geojson&steps=true';
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    if (!j.routes || !j.routes.length) throw new Error('sem rota');
    return {
      coords: j.routes[0].geometry.coordinates,
      dist: j.routes[0].distance,
      seg: j.routes[0].duration,
      estimada: false,
      passos: passosDaResposta(j.routes[0])
    };
  } finally {
    clearTimeout(timer);
  }
}

// Passos (manobras) do OSRM num formato enxuto para a narração por voz.
export function passosDaResposta(rota) {
  const passos = [];
  for (const perna of rota.legs || []) {
    for (const s of perna.steps || []) {
      const m = s.maneuver || {};
      passos.push({
        tipo: m.type,
        modificador: m.modifier,
        rua: s.name || '',
        bearing: m.bearing_after,
        dist: s.distance || 0
      });
    }
  }
  return passos;
}

const VAZIO = { type: 'FeatureCollection', features: [] };

export function prepararCamadas(map) {
  if (!map.getSource('rota')) {
    map.addSource('rota', { type: 'geojson', data: VAZIO, lineMetrics: true });
  }
  if (!map.getLayer('rota-contorno')) {
    map.addLayer({
      id: 'rota-contorno', type: 'line', source: 'rota',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-gradient': solido('#ffffff'), 'line-width': 10 }
    });
    map.addLayer({
      id: 'rota-linha', type: 'line', source: 'rota',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-gradient': solido(AZUL), 'line-width': 6 }
    });
  }
}

export function definirRota(map, coords) {
  prepararCamadas(map);
  map.getSource('rota').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords } });
}

export function limparRota(map, caminhante) {
  cancelAnimationFrame(animacao);
  if (caminhante) caminhante.remove();
  if (map.getSource('rota')) map.getSource('rota').setData(VAZIO);
}

function solido(cor) {
  return ['interpolate', ['linear'], ['line-progress'], 0, cor, 1, cor];
}

// Mostra a linha do início até a fração p (0..1) usando line-gradient.
function revelar(map, p) {
  if (p >= 1) {
    map.setPaintProperty('rota-linha', 'line-gradient', solido(AZUL));
    map.setPaintProperty('rota-contorno', 'line-gradient', solido('#ffffff'));
    return;
  }
  const a = Math.min(Math.max(p, 0.0005), 0.998);
  map.setPaintProperty('rota-linha', 'line-gradient',
    ['interpolate', ['linear'], ['line-progress'], 0, AZUL, a, AZUL, a + 0.001, 'rgba(26,115,232,0)', 1, 'rgba(26,115,232,0)']);
  map.setPaintProperty('rota-contorno', 'line-gradient',
    ['interpolate', ['linear'], ['line-progress'], 0, '#ffffff', a, '#ffffff', a + 0.001, 'rgba(255,255,255,0)', 1, 'rgba(255,255,255,0)']);
}

export function animarRota(map, caminhante, coords, aoChegar) {
  cancelAnimationFrame(animacao);

  const cum = [0];
  for (let i = 1; i < coords.length; i++) {
    cum.push(cum[i - 1] + distancia(
      { lon: coords[i - 1][0], lat: coords[i - 1][1] },
      { lon: coords[i][0], lat: coords[i][1] }
    ));
  }
  const total = cum[cum.length - 1] || 1;

  function ponto(d) {
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const t = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
    return [
      coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t,
      coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t
    ];
  }

  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (semMovimento) {
    revelar(map, 1);
    aoChegar();
    return;
  }

  const duracao = Math.min(3200, Math.max(1600, total * 4)); // 1,6 s a 3,2 s conforme o tamanho
  const t0 = performance.now();
  caminhante.setLngLat(coords[0]).addTo(map);
  let chegou = false, tCiclo = 0;
  revelar(map, 0);

  function quadro(agora) {
    if (!chegou) {
      const x = Math.min(1, (agora - t0) / duracao);
      const p = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; // acelera e desacelera
      revelar(map, p);
      caminhante.setLngLat(ponto(p * total));
      if (x >= 1) { chegou = true; tCiclo = agora; aoChegar(); }
    } else {
      const q = ((agora - tCiclo) % 4000) / 4000; // pontinho segue passeando pela rota
      caminhante.setLngLat(ponto(q * total));
    }
    animacao = requestAnimationFrame(quadro);
  }
  animacao = requestAnimationFrame(quadro);
}
