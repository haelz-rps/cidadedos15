// Geometria e formatação de distâncias. Pontos são objetos {lon, lat}.

const RAIO_TERRA = 6371000;
const RAD = Math.PI / 180;

export function distancia(a, b) {
  const dLat = (b.lat - a.lat) * RAD;
  const dLon = (b.lon - a.lon) * RAD;
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_TERRA * Math.asin(Math.sqrt(h));
}

export function formatarDistancia(metros) {
  if (metros < 1000) return Math.max(10, Math.round(metros / 10) * 10) + ' m';
  return (metros / 1000).toFixed(1).replace('.', ',') + ' km';
}

export function estimarMinutos(metros) {
  return Math.max(1, Math.round(metros / 70));
}
