// Máquina de estados do totem: 'visao' (lista navegável) ⇄ 'rota' (card aberto).
// aplicar(cmd) devolve efeitos que o main.js executa; nenhum acesso a DOM/mapa aqui.

export function criarEstado(numLugares) {
  let modo = 'visao';
  let selecao = 0;

  function mover(passo) {
    selecao = (selecao + passo + numLugares) % numLugares;
  }

  return {
    get modo() { return modo; },
    get selecao() { return selecao; },

    // Clique direto em item/pino: foca o índice pedido, fechando a rota se aberta.
    selecionar(indice) {
      const efeitos = [];
      if (modo === 'rota') {
        modo = 'visao';
        efeitos.push({ tipo: 'fecharRota' });
      }
      selecao = indice;
      efeitos.push({ tipo: 'selecionar', indice });
      return efeitos;
    },

    aplicar(cmd) {
      if (modo === 'visao') {
        if (cmd === 'NEXT' || cmd === 'PREV') {
          mover(cmd === 'NEXT' ? 1 : -1);
          return [{ tipo: 'selecionar', indice: selecao }];
        }
        if (cmd === 'SELECT') {
          modo = 'rota';
          return [{ tipo: 'abrirRota', indice: selecao }];
        }
        if (cmd === 'INATIVIDADE') return [{ tipo: 'visaoGeral' }];
        return [];
      }

      // modo === 'rota'
      if (cmd === 'SELECT' || cmd === 'INATIVIDADE') {
        modo = 'visao';
        return [{ tipo: 'fecharRota' }, { tipo: 'visaoGeral' }];
      }
      if (cmd === 'NEXT' || cmd === 'PREV') {
        modo = 'visao';
        mover(cmd === 'NEXT' ? 1 : -1);
        return [{ tipo: 'fecharRota' }, { tipo: 'selecionar', indice: selecao }];
      }
      return [];
    }
  };
}
