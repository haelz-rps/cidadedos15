// Acabamento do estilo ilustrado (Liberty): prédios 3D com cor por altura,
// luz direcional quente, céu no horizonte e tons mais vivos de água/vegetação.
// Varre as camadas do estilo em vez de depender de IDs exatos.

export function melhorarEstilo(map) {
  const estilo = map.getStyle();

  const corPorAltura = ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 8],
    0, '#efe8da', 15, '#e3d9c6', 40, '#d2c5ad', 90, '#bfb094'];

  let tem3d = false;
  estilo.layers.forEach((l) => {
    if (l.type === 'fill-extrusion') {
      tem3d = true;
      map.setPaintProperty(l.id, 'fill-extrusion-color', corPorAltura);
      map.setPaintProperty(l.id, 'fill-extrusion-opacity', 0.95);
      try { map.setPaintProperty(l.id, 'fill-extrusion-vertical-gradient', true); } catch (e) { /* propriedade ausente nesta versão */ }
    }
  });
  if (!tem3d && map.getSource('openmaptiles')) {
    map.addLayer({
      id: 'predios-3d', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 14,
      paint: {
        'fill-extrusion-color': corPorAltura,
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.95,
        'fill-extrusion-vertical-gradient': true
      }
    });
  }

  estilo.layers.forEach((l) => {
    const id = l.id.toLowerCase();
    try {
      if (l.type === 'fill' && (id === 'water' || id.startsWith('water-') || id.startsWith('water_'))) {
        map.setPaintProperty(l.id, 'fill-color', '#8ec4e0');
      }
      if (l.type === 'fill' && (id.includes('park') || id.includes('grass') || id.includes('wood') || id.includes('vegetation'))) {
        map.setPaintProperty(l.id, 'fill-color', '#c3e2b0');
      }
    } catch (e) { /* camada sem essa propriedade */ }
  });

  try { map.setLight({ anchor: 'viewport', position: [1.25, 200, 50], color: '#fff6e8', intensity: 0.4 }); } catch (e) { /* sem suporte */ }
  try {
    map.setSky({
      'sky-color': '#a8cfe8', 'horizon-color': '#f6e7cd', 'fog-color': '#f1e3cc',
      'sky-horizon-blend': 0.7, 'horizon-fog-blend': 0.55, 'fog-ground-blend': 0.9
    });
  } catch (e) { /* sem suporte */ }
}
