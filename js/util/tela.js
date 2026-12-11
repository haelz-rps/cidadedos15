// Layout de celular: o painel vira um cabeçalho em cima e uma faixa de lugares
// embaixo do mapa. O limite precisa ser o mesmo da media query de styles.css.

export const CONSULTA_CELULAR = '(max-width: 700px)';

export function ehCelular() {
  return typeof matchMedia === 'function' && matchMedia(CONSULTA_CELULAR).matches;
}
