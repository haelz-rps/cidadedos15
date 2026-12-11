// Site de apresentação: anima a tela de espera do topo e monta a grade de lugares
// a partir de js/config.js (o mesmo arquivo do totem).
import { LUGARES } from '../js/config.js';
import { resolverFoto, urlResumoWikipedia } from '../js/ui/fotos.js';

const TROCA_SLIDE_MS = 5000;

// ---------- Tela de espera: as artes de fotos/ se alternam, como no totem ----------
function iniciarSlides() {
  const slides = [...document.querySelectorAll('#slides .slide')];
  if (slides.length < 2) return;
  let atual = 0;
  setInterval(() => {
    if (document.hidden) return;
    slides[atual].classList.remove('visivel');
    atual = (atual + 1) % slides.length;
    slides[atual].classList.add('visivel');
  }, TROCA_SLIDE_MS);
}

// ---------- Lugares ----------
function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function cartao(lugar, i) {
  const li = criar('li', 'lugar');
  const foto = criar('div', 'lugar-foto');
  foto.dataset.letra = lugar.nome[0];
  const corpo = criar('div', 'lugar-corpo');
  corpo.append(
    criar('span', 'lugar-num', String(i + 1).padStart(2, '0')),
    criar('h3', '', lugar.nome),
    criar('p', '', lugar.nota)
  );
  li.append(foto, corpo);
  return li;
}

// Último cartão da grade: deixa claro que a lista não acaba ali.
function cartaoMais() {
  const li = criar('li', 'lugar lugar-mais');
  const sinal = criar('span', 'lugar-mais-sinal', '+');
  sinal.setAttribute('aria-hidden', 'true');
  li.append(sinal, criar('p', '', 'Estes são só alguns lugares cadastrados. O totem aceita novos.'));
  return li;
}

function carrega(src) {
  return new Promise((resolver) => {
    const img = new Image();
    img.onload = () => resolver(true);
    img.onerror = () => resolver(false);
    img.src = src;
  });
}

// Como no totem, mas preferindo uma imagem leve: são 15 cartões pequenos.
async function buscarWikipedia(titulo) {
  try {
    const r = await fetch(urlResumoWikipedia(titulo));
    if (!r.ok) return null;
    const j = await r.json();
    if (j.originalimage && j.originalimage.width <= 1600) return j.originalimage.source;
    return (j.thumbnail && j.thumbnail.source) || null;
  } catch {
    return null;
  }
}

// resolverFoto devolve caminhos relativos à raiz do projeto (assets/img/...);
// o site está em site/, então o arquivo local fica um nível acima.
async function fotoDoLugar(lugar) {
  const url = await resolverFoto(lugar, {
    tentarImagem: (src) => carrega('../' + src),
    buscarWikipedia
  });
  if (!url) return null;
  return /^https?:/.test(url) ? url : '../' + url;
}

function montarLugares() {
  document.querySelectorAll('[data-total]').forEach((el) => { el.textContent = LUGARES.length; });

  const grade = document.getElementById('grade');
  const cartoes = LUGARES.map(cartao);
  grade.replaceChildren(...cartoes, cartaoMais());

  // As fotos só são buscadas quando a seção se aproxima da tela.
  const observador = new IntersectionObserver((entradas) => {
    if (!entradas.some((e) => e.isIntersecting)) return;
    observador.disconnect();
    LUGARES.forEach(async (lugar, i) => {
      const url = await fotoDoLugar(lugar);
      if (!url) return; // fica a inicial
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.onload = () => img.classList.add('carregou');
      img.src = url;
      cartoes[i].querySelector('.lugar-foto').append(img);
    });
  }, { rootMargin: '600px 0px' });
  observador.observe(grade);
}

iniciarSlides();
montarLugares();
