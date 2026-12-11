// "Papel de parede" do totem: sem interação por um tempo, cobre o mapa com as
// imagens de fotos/ em sequência (esmaecimento cruzado + zoom lento).
// Duas camadas se alternam: enquanto uma aparece, a outra prepara a próxima imagem.

export function criarDescanso({ imagens, trocaMs, aoIniciar, aoAcordar }) {
  const el = document.getElementById('descanso');
  const camadas = [...el.querySelectorAll('.slide')];
  let atual = 0;       // índice da imagem na tela
  let frente = 0;      // camada visível
  let timer = 0;
  let ativo = false;

  function preparar(camada, src) {
    const url = 'url("' + encodeURI(src) + '")';
    camada.querySelector('.slide-fundo').style.backgroundImage = url;
    camada.querySelector('.slide-img').style.backgroundImage = url;
  }

  function mostrar(camada) {
    // Reinicia o zoom: remove a classe, força um reflow e aplica de novo.
    camada.classList.remove('visivel');
    void camada.offsetWidth;
    camada.classList.add('visivel');
  }

  function proxima() {
    atual = (atual + 1) % imagens.length;
    const tras = 1 - frente;
    preparar(camadas[tras], imagens[atual]);
    const img = new Image();
    img.onload = img.onerror = () => {
      if (!ativo) return;
      mostrar(camadas[tras]);
      camadas[frente].classList.remove('visivel');
      frente = tras;
      timer = setTimeout(proxima, trocaMs);
    };
    img.src = encodeURI(imagens[atual]);
  }

  // Pré-carrega tudo uma vez para a troca não piscar.
  imagens.forEach((src) => { new Image().src = encodeURI(src); });

  el.addEventListener('pointerdown', () => acordar());

  function iniciar() {
    if (ativo || !imagens.length) return;
    ativo = true;
    camadas.forEach((c) => c.classList.remove('visivel'));
    preparar(camadas[frente], imagens[atual]);
    mostrar(camadas[frente]);
    el.hidden = false;
    void el.offsetWidth;
    el.classList.add('ativo');
    if (imagens.length > 1) timer = setTimeout(proxima, trocaMs);
    if (aoIniciar) aoIniciar();
  }

  function acordar() {
    if (!ativo) return;
    ativo = false;
    clearTimeout(timer);
    el.classList.remove('ativo');
    setTimeout(() => { if (!ativo) el.hidden = true; }, 900); // espera o esmaecimento
    if (aoAcordar) aoAcordar();
  }

  return {
    iniciar,
    acordar,
    get ativo() { return ativo; }
  };
}
