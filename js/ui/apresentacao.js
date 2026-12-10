// Faixa da apresentação: foto, nome e nota do lugar enquanto a câmera gira em
// volta dele. A barra de progresso mostra quanto falta para o caminho aparecer.

export function criarApresentacao() {
  const el = document.getElementById('apresentacao');
  const foto = document.getElementById('apFoto');
  const nome = document.getElementById('apNome');
  const nota = document.getElementById('apNota');

  return {
    mostrar({ lugar, letra, foto: url, duracao }) {
      nome.textContent = lugar.nome;
      nota.textContent = lugar.nota;
      foto.style.backgroundImage = url ? 'url("' + url + '")' : '';
      foto.textContent = url ? '' : letra;
      el.style.setProperty('--duracao', duracao + 'ms');
      // Reinicia as animações (foto e progresso) a cada lugar.
      el.classList.remove('aberta');
      void el.offsetWidth;
      el.classList.add('aberta');
    },

    esconder() {
      el.classList.remove('aberta');
    }
  };
}
