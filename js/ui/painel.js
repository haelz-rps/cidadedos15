// Painel esquerdo: lista de lugares com foto, seleção e distâncias.

import { distancia, formatarDistancia, estimarMinutos } from '../util/geo.js';

export function criarPainel({ lugares, totem, aoEscolher }) {
  const elLista = document.getElementById('lista');
  const itens = [];
  const distEls = [];

  lugares.forEach((l, i) => {
    const li = document.createElement('li');
    li.className = 'item';

    const foto = document.createElement('div');
    foto.className = 'foto';
    foto.textContent = String.fromCharCode(65 + i);

    const corpo = document.createElement('div');
    const h3 = document.createElement('h3');
    h3.textContent = l.nome;
    const nota = document.createElement('p');
    nota.textContent = l.nota;
    const dist = document.createElement('span');
    dist.className = 'dist';
    const acao = document.createElement('span');
    acao.className = 'acao';
    acao.innerHTML = '<b class="so-joystick">●</b><span class="so-joystick">Selecionar para ver o caminho</span>' +
      '<span class="so-toque">Ver o caminho →</span>'; // no celular, o toque no item selecionado abre a rota
    corpo.append(h3, nota, dist, acao);

    li.append(foto, corpo);
    li.addEventListener('click', () => aoEscolher(i));
    elLista.appendChild(li);
    itens.push(li);
    distEls.push(dist);
  });

  function atualizarDistancias(posTotem) {
    lugares.forEach((l, i) => {
      const d = distancia(posTotem, l);
      distEls[i].textContent = formatarDistancia(d) + ' · ~' + estimarMinutos(d) + ' min a pé';
    });
  }
  atualizarDistancias(totem);

  return {
    atualizarSelecao(indice) {
      itens.forEach((li, i) => li.classList.toggle('sel', i === indice));
      itens[indice].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    atualizarDistancias,
    definirFoto(indice, url) {
      const foto = itens[indice].querySelector('.foto');
      foto.style.backgroundImage = 'url("' + url + '")';
      foto.textContent = '';
    }
  };
}
