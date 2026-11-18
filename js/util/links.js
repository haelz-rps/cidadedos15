// Links externos gerados pelo totem.

export function linkRota(origem, destino) {
  return 'https://www.google.com/maps/dir/?api=1&travelmode=walking' +
    '&origin=' + origem.lat.toFixed(6) + ',' + origem.lon.toFixed(6) +
    '&destination=' + destino.lat.toFixed(6) + ',' + destino.lon.toFixed(6);
}
