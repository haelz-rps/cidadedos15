// Marcadores do mapa: pinos circulares com foto, totem arrastável e caminhante.

/* global maplibregl */

const SVG_TOTEM =
  '<svg width="42" height="78" viewBox="0 0 30 62" aria-hidden="true">' +
  '<rect x="2" y="2" width="26" height="52" rx="4" fill="#2f8f4e" stroke="#fff" stroke-width="2"/>' +
  '<rect x="6" y="7" width="18" height="21" rx="2" fill="#d9f2e1"/>' +
  '<rect x="9" y="11" width="12" height="2.5" rx="1" fill="#2f8f4e"/>' +
  '<rect x="9" y="16" width="8" height="2.5" rx="1" fill="#2f8f4e"/>' +
  '<circle cx="15" cy="38" r="3" fill="#fff"/>' +
  '<rect x="10" y="54" width="10" height="6" rx="1.5" fill="#2f8f4e" stroke="#fff" stroke-width="1.5"/>' +
  '</svg>';

export function criarMarcadores(map, { lugares, totem, aoClicarLugar, aoArrastarTotem, totemArrastavel = true }) {
  const pinos = [];

  lugares.forEach((l, i) => {
    const el = document.createElement('div');
    el.className = 'pino';
    const bola = document.createElement('div');
    bola.className = 'bola';
    const letra = document.createElement('span');
    letra.textContent = String.fromCharCode(65 + i);
    bola.appendChild(letra);
    el.appendChild(bola);
    el.addEventListener('click', () => aoClicarLugar(i));
    pinos.push(el);
    new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([l.lon, l.lat]).addTo(map);
  });

  const elTotem = document.createElement('div');
  elTotem.className = 'totem-marc';
  elTotem.title = totemArrastavel ? 'Totem. Arraste para ajustar a posição.' : 'Totem';
  elTotem.innerHTML = '<span class="halo"></span>' + SVG_TOTEM;
  const totemMarker = new maplibregl.Marker({ element: elTotem, anchor: 'bottom', draggable: totemArrastavel })
    .setLngLat([totem.lon, totem.lat]).addTo(map);
  totemMarker.on('dragend', () => {
    const p = totemMarker.getLngLat();
    aoArrastarTotem({ lon: p.lng, lat: p.lat });
  });

  const dot = document.createElement('div');
  dot.className = 'caminhante';
  const caminhante = new maplibregl.Marker({ element: dot });

  return {
    atualizarSelecao(indice) {
      pinos.forEach((p, i) => p.classList.toggle('sel', i === indice));
    },
    definirFoto(indice, url) {
      const bola = pinos[indice].querySelector('.bola');
      bola.style.backgroundImage = 'url("' + url + '")';
      bola.innerHTML = '';
    },
    moverTotem(pos) {
      totemMarker.setLngLat([pos.lon, pos.lat]);
    },
    caminhante
  };
}
