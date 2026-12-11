// Música da tela de repouso (papel de parede): toca em loop enquanto a tela
// está ativa, com o volume subindo e descendo devagar. Sem o arquivo, ou se o
// navegador bloquear o som, o totem segue funcionando em silêncio.

export function criarMusica({ src, volume = 0.5, fadeMs = 1500, estaMudo = () => false }) {
  if (!src || typeof Audio === 'undefined') return { tocar() {}, parar() {} };

  const audio = new Audio(src);
  audio.loop = true;
  audio.preload = 'metadata'; // o arquivo pode ser grande: baixa sob demanda
  audio.volume = 0;
  let quadro = 0;
  let querTocar = false;

  audio.addEventListener('error', () => console.warn('[Música] não achei o arquivo:', src));

  // Timer comum (e não requestAnimationFrame): continua mesmo com a aba em
  // segundo plano, senão a música ficaria no volume 0.
  function rampa(alvo, aoTerminar) {
    clearInterval(quadro);
    const inicio = Date.now();
    const de = audio.volume;
    quadro = setInterval(() => {
      const t = Math.min(1, (Date.now() - inicio) / fadeMs);
      audio.volume = de + (alvo - de) * t;
      if (t < 1) return;
      clearInterval(quadro);
      if (aoTerminar) aoTerminar();
    }, 50);
  }

  function tocar() {
    querTocar = true;
    if (estaMudo()) { console.info('[Música] silenciada pelo botão 🔇'); return; }
    audio.play()
      .then(() => { console.info('[Música] tocando'); if (querTocar) rampa(volume); })
      .catch((e) => {
        // Sem um clique ou tecla antes, o navegador bloqueia o som: fica em silêncio.
        console.warn('[Música] o navegador bloqueou o som (clique na página antes):', e.name);
      });
  }

  function parar() {
    querTocar = false;
    rampa(0, () => { if (!querTocar) audio.pause(); });
  }

  return { tocar, parar };
}
