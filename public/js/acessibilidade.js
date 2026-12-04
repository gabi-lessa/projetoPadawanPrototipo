const chaveContraste = 'diario-preferencia-contraste';
const chaveFonte = 'diario-preferencia-fonte';
const tamanhoMinimo = 80;
const tamanhoMaximo = 150;
const incremento = 10;

export function iniciarAcessibilidade(avisarErro) {
  const documento = document.documentElement;
  const botaoContraste = document.getElementById('alternar-contraste');
  const botaoAumentar = document.getElementById('aumentar-fonte');
  const botaoDiminuir = document.getElementById('diminuir-fonte');
  const tamanhoAtual = document.getElementById('tamanho-atual');
  let percentualFonte = 100;
  let altoContraste = false;

  function aplicarPreferencias() {
    documento.dataset.tema = altoContraste ? 'alto-contraste' : 'padrao';
    documento.style.setProperty('--tamanho-texto', `${percentualFonte}%`);
    botaoContraste.setAttribute('aria-pressed', String(altoContraste));
    tamanhoAtual.value = `Texto: ${percentualFonte}%`;
  }

  try {
    altoContraste = localStorage.getItem(chaveContraste) === 'true';
    const fonteSalva = Number(localStorage.getItem(chaveFonte));
    if (Number.isFinite(fonteSalva) && fonteSalva >= tamanhoMinimo && fonteSalva <= tamanhoMaximo) {
      percentualFonte = fonteSalva;
    }
  } catch {
    avisarErro('Não foi possível carregar as preferências de acessibilidade salvas.');
  }
  aplicarPreferencias();

  botaoContraste.addEventListener('click', () => {
    altoContraste = !altoContraste;
    aplicarPreferencias();
    try {
      localStorage.setItem(chaveContraste, String(altoContraste));
    } catch {
      avisarErro('O contraste foi alterado, mas não foi possível salvar essa preferência.');
    }
  });

  function alterarFonte(delta) {
    percentualFonte = Math.min(tamanhoMaximo, Math.max(tamanhoMinimo, percentualFonte + delta));
    aplicarPreferencias();
    try {
      localStorage.setItem(chaveFonte, String(percentualFonte));
    } catch {
      avisarErro('O tamanho do texto foi alterado, mas não foi possível salvar essa preferência.');
    }
  }

  botaoAumentar.addEventListener('click', () => alterarFonte(incremento));
  botaoDiminuir.addEventListener('click', () => alterarFonte(-incremento));
}
