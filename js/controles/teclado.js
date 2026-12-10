// Teclado espelha o joystick (e adiciona zoom para depuração).

export function instalarTeclado(emitir, map) {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target && e.target.tagName === 'BUTTON') return;

    if (e.key === 'ArrowUp') emitir('PREV');
    else if (e.key === 'ArrowDown') emitir('NEXT');
    else if (e.key === 'Enter') emitir('SELECT');
    // Esc = "voltar": fecha a rota se aberta, senão reenquadra — os mesmos efeitos de INATIVIDADE.
    else if (e.key === 'Escape') emitir('INATIVIDADE');
    else if (e.key === '+' || e.key === '=') map?.zoomIn({ duration: 250 });
    else if (e.key === '-' || e.key === '_') map?.zoomOut({ duration: 250 });
    else return;

    e.preventDefault();
  });
}
