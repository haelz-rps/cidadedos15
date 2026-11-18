// Brilho rápido no glifo da barra quando um comando chega (joystick ou teclado).

const DURACAO = 200;

export function piscarGlifo(cmd) {
  const el = document.querySelector('.glifo[data-glifo="' + cmd + '"]');
  if (!el) return;
  el.classList.add('acionado');
  setTimeout(() => el.classList.remove('acionado'), DURACAO);
}
