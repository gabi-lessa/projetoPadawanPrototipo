const svgInicio = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
const svgFim = '</svg>';

const caminhos = {
  'humor-otimo': '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
  'humor-bem': '<circle cx="12" cy="12" r="9"/><path d="M8.5 14s1.3 1.5 3.5 1.5 3.5-1.5 3.5-1.5"/><path d="M9 9h.01M15 9h.01"/>',
  'humor-neutro': '<circle cx="12" cy="12" r="9"/><path d="M8.5 15h7"/><path d="M9 9h.01M15 9h.01"/>',
  'humor-cansado': '<circle cx="12" cy="12" r="9"/><path d="M8.5 15.5c1-.7 2.2-1 3.5-1s2.5.3 3.5 1"/><path d="m7.5 9 2 1m7-1-2 1"/>',
  'humor-dificil': '<circle cx="12" cy="12" r="9"/><path d="M8.5 16s1-2 3.5-2 3.5 2 3.5 2"/><path d="m8 9 2 1m6-1-2 1"/>',
  agua: '<path d="M12 3.5S6 10 6 14a6 6 0 0 0 12 0c0-4-6-10.5-6-10.5Z"/><path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5"/>',
  leitura: '<path d="M4 5.5A3.5 3.5 0 0 1 7.5 4H12v16H7.5A3.5 3.5 0 0 0 4 21.5z"/><path d="M20 5.5A3.5 3.5 0 0 0 16.5 4H12v16h4.5a3.5 3.5 0 0 1 3.5 1.5z"/>',
  movimento: '<circle cx="12" cy="4.5" r="1.5"/><path d="m10 8-2 4 3 2 1 6m2-12 2 4 3 1m-8-3 3 2 2 4"/>',
  natureza: '<path d="M20 4c-8 0-13 3-13 9a5 5 0 0 0 5 5c6 0 8-6 8-14Z"/><path d="M4 21c2-5 5-8 11-11"/>',
  descanso: '<path d="M19.5 15.5A8 8 0 0 1 8.5 4.5 8.5 8.5 0 1 0 19.5 15.5Z"/><path d="m16 4 .5 2 2 .5-2 .5-.5 2-.5-2-2-.5 2-.5z"/>',
  alimentacao: '<path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M17 3v18m0-18c2 2 3 5 3 8h-3"/>',
  musica: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  respiracao: '<path d="M12 20V8"/><path d="M12 12c-5 0-8-3-8-8 5 0 8 3 8 8Zm0 3c5 0 8-3 8-8-5 0-8 3-8 8Z"/>',
  conexao: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0m0-4a4.5 4.5 0 0 1 6 4"/>',
  criatividade: '<path d="M9 18h6m-5 3h4"/><path d="M8 14a7 7 0 1 1 8 0c-1 .7-1 2-1 2h-6s0-1.3-1-2Z"/><path d="M12 2v2m8 6h-2M6 10H4m13-5-1.5 1.5M7 5 5.5 6.5"/>',
  autocuidado: '<path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.8 2.8Z"/><path d="M8 12h2l1-2 2 4 1-2h2"/>'
};

export function iconeSvg(chave) {
  const caminho = caminhos[chave] || caminhos.autocuidado;
  return `${svgInicio}${caminho}${svgFim}`;
}

export function aplicarIcones(raiz = document) {
  raiz.querySelectorAll('[data-icone]').forEach((elemento) => {
    elemento.innerHTML = iconeSvg(elemento.dataset.icone);
  });
}
