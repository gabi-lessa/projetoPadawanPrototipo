import {
  atualizarRegistro,
  atualizarTarefa,
  criarRegistro,
  criarTarefa,
  excluirRegistro,
  excluirTarefa,
  listarRegistros,
  listarTarefas
} from './api.js';
import { aplicarIcones, iconeSvg } from './icones.js';
import { iniciarAcessibilidade } from './acessibilidade.js';

const formularioRegistro = document.getElementById('formulario-registro');
const formularioTarefa = document.getElementById('formulario-tarefa');
const listaRegistros = document.getElementById('lista-registros');
const listaTarefas = document.getElementById('lista-tarefas');
const mensagemStatus = document.getElementById('mensagem-status');
const dialogoConfirmacao = document.getElementById('dialogo-confirmacao');
const textoConfirmacao = document.getElementById('texto-confirmacao');
const salvarRegistroBotao = document.getElementById('salvar-registro');
const cancelarEdicaoRegistro = document.getElementById('cancelar-edicao-registro');
const salvarTarefaBotao = document.getElementById('salvar-tarefa');
const cancelarEdicaoTarefa = document.getElementById('cancelar-edicao-tarefa');
const humores = {
  otimo: 'Ótimo',
  bem: 'Bem',
  neutro: 'Neutro',
  cansado: 'Cansado',
  dificil: 'Difícil'
};
const atividades = {
  agua: 'Beber água',
  leitura: 'Leitura',
  movimento: 'Movimento',
  natureza: 'Natureza',
  descanso: 'Descanso',
  alimentacao: 'Alimentação',
  musica: 'Música',
  respiracao: 'Respiração',
  conexao: 'Conexão',
  criatividade: 'Criatividade'
};
const iconesPermitidos = new Set([
  ...Object.keys(atividades),
  'autocuidado'
]);

let registros = [];
let tarefas = [];
let registroEmEdicao = null;
let tarefaEmEdicao = null;
let acaoExclusaoPendente = null;

function informar(mensagem) {
  mensagemStatus.textContent = mensagem;
}

function informarErro(acao, erro) {
  informar(`${acao}: ${erro.message}`);
}

function dataLocalHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function criarBotao(rotulo, acao, classe = 'botao-acao') {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = classe;
  botao.dataset.acao = acao;
  botao.textContent = rotulo;
  return botao;
}

function renderizarRegistros() {
  listaRegistros.replaceChildren();
  document.getElementById('resumo-registros').textContent =
    `${registros.length} ${registros.length === 1 ? 'registro' : 'registros'}`;

  if (registros.length === 0) {
    const vazio = document.createElement('li');
    vazio.className = 'lista-vazia';
    vazio.textContent = 'Seus registros aparecerão aqui.';
    listaRegistros.append(vazio);
    return;
  }

  registros.forEach((registro) => {
    const item = document.createElement('li');
    item.className = 'item-registro';
    item.dataset.id = registro.id;

    const titulo = document.createElement('h3');
    titulo.textContent = new Date(`${registro.data}T12:00:00`).toLocaleDateString('pt-BR', {
      dateStyle: 'long'
    });

    const humor = document.createElement('p');
    humor.className = 'humor-registro';
    const iconeHumor = document.createElement('span');
    iconeHumor.className = 'icone';
    iconeHumor.setAttribute('aria-hidden', 'true');
    iconeHumor.innerHTML = iconeSvg(`humor-${registro.humor}`);
    humor.append(iconeHumor, document.createTextNode(humores[registro.humor] || registro.humor));

    item.append(titulo, humor);

    if (registro.atividades.length > 0) {
      const listaAtividades = document.createElement('p');
      listaAtividades.className = 'atividades-registro texto-suave';
      listaAtividades.textContent = `Atividades: ${registro.atividades
        .map((atividade) => atividades[atividade] || atividade)
        .join(', ')}`;
      item.append(listaAtividades);
    }

    if (registro.nota) {
      const nota = document.createElement('p');
      nota.className = 'nota-registro';
      nota.textContent = registro.nota;
      item.append(nota);
    }

    const botoes = document.createElement('div');
    botoes.className = 'botoes-item';
    botoes.append(
      criarBotao('Editar', 'editar-registro'),
      criarBotao('Excluir', 'excluir-registro', 'botao-acao botao-excluir')
    );
    item.append(botoes);
    listaRegistros.append(item);
  });
}

function renderizarTarefas() {
  listaTarefas.replaceChildren();

  if (tarefas.length === 0) {
    const vazio = document.createElement('li');
    vazio.className = 'lista-vazia';
    vazio.textContent = 'Nenhum lembrete por enquanto. Você pode adicionar um acima.';
    listaTarefas.append(vazio);
    return;
  }

  tarefas.forEach((tarefa) => {
    const item = document.createElement('li');
    item.className = `tarefa${tarefa.concluida ? ' concluida' : ''}`;
    item.dataset.id = tarefa.id;

    const controle = document.createElement('div');
    controle.className = 'tarefa-conclusao';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `conclusao-${tarefa.id}`;
    checkbox.checked = tarefa.concluida;
    checkbox.dataset.acao = 'alternar-tarefa';
    checkbox.setAttribute('aria-label', `${tarefa.concluida ? 'Desmarcar' : 'Marcar'} ${tarefa.titulo} como concluída`);
    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.title = `${tarefa.concluida ? 'Desmarcar' : 'Marcar'} como concluída`;
    const icon = document.createElement('span');
    icon.className = 'icone';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = iconeSvg(tarefa.icone);
    label.append(icon);
    controle.append(checkbox, label);

    const conteudo = document.createElement('div');
    conteudo.className = 'conteudo-tarefa';
    const titulo = document.createElement('h3');
    titulo.textContent = tarefa.titulo;
    conteudo.append(titulo);

    const botoes = document.createElement('div');
    botoes.className = 'botoes-item';
    botoes.append(
      criarBotao('Editar', 'editar-tarefa'),
      criarBotao('Excluir', 'excluir-tarefa', 'botao-acao botao-excluir')
    );
    item.append(controle, conteudo, botoes);
    listaTarefas.append(item);
  });
}

async function carregarDados() {
  try {
    [registros, tarefas] = await Promise.all([listarRegistros(), listarTarefas()]);
    renderizarRegistros();
    renderizarTarefas();
  } catch (erro) {
    informarErro('Não foi possível carregar os dados', erro);
  }
}

function limparEdicaoRegistro() {
  registroEmEdicao = null;
  formularioRegistro.reset();
  formularioRegistro.elements.data.value = dataLocalHoje();
  salvarRegistroBotao.textContent = 'Salvar registro';
  cancelarEdicaoRegistro.hidden = true;
}

function iniciarEdicaoRegistro(registro) {
  registroEmEdicao = registro.id;
  formularioRegistro.elements.data.value = registro.data;
  formularioRegistro.elements.humor.value = registro.humor;
  formularioRegistro.elements.nota.value = registro.nota;
  formularioRegistro.querySelectorAll('input[name="atividades"]').forEach((checkbox) => {
    checkbox.checked = registro.atividades.includes(checkbox.value);
  });
  salvarRegistroBotao.textContent = 'Atualizar registro';
  cancelarEdicaoRegistro.hidden = false;
  document.getElementById(`humor-${registro.humor}`).focus();
}

function limparEdicaoTarefa() {
  tarefaEmEdicao = null;
  formularioTarefa.reset();
  document.getElementById('icone-tarefa-autocuidado').checked = true;
  salvarTarefaBotao.textContent = 'Adicionar tarefa';
  cancelarEdicaoTarefa.hidden = true;
}

function iniciarEdicaoTarefa(tarefa) {
  tarefaEmEdicao = tarefa.id;
  formularioTarefa.elements.titulo.value = tarefa.titulo;
  const icone = formularioTarefa.querySelector(`input[name="icone"][value="${CSS.escape(tarefa.icone)}"]`);
  if (icone) {
    icone.checked = true;
  } else {
    document.getElementById('icone-tarefa-autocuidado').checked = true;
  }
  salvarTarefaBotao.textContent = 'Atualizar tarefa';
  cancelarEdicaoTarefa.hidden = false;
  formularioTarefa.elements.titulo.focus();
}

function dadosCompletosTarefa(id, alteracoes) {
  const tarefaAtual = tarefas.find((tarefa) => tarefa.id === id);
  return {
    titulo: alteracoes.titulo ?? tarefaAtual.titulo,
    icone: alteracoes.icone ?? tarefaAtual.icone,
    concluida: alteracoes.concluida ?? tarefaAtual.concluida
  };
}

function solicitarExclusao(mensagem, acao) {
  textoConfirmacao.textContent = mensagem;
  acaoExclusaoPendente = acao;
  dialogoConfirmacao.returnValue = '';
  dialogoConfirmacao.showModal();
}

dialogoConfirmacao.addEventListener('close', async () => {
  const acao = acaoExclusaoPendente;
  acaoExclusaoPendente = null;
  if (dialogoConfirmacao.returnValue === 'confirmar' && acao) {
    await acao();
  }
});

formularioRegistro.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const formulario = new FormData(formularioRegistro);
  const registro = {
    data: formulario.get('data'),
    humor: formulario.get('humor'),
    atividades: formulario.getAll('atividades'),
    nota: formulario.get('nota').trim()
  };

  if (!registro.data) {
    informar('Informe uma data para o registro.');
    formularioRegistro.elements.data.focus();
    return;
  }
  if (!Object.hasOwn(humores, registro.humor)) {
    informar('Selecione um humor válido.');
    document.getElementById('humor-otimo').focus();
    return;
  }

  try {
    if (registroEmEdicao) {
      await atualizarRegistro(registroEmEdicao, registro);
      informar('Registro atualizado.');
    } else {
      await criarRegistro(registro);
      informar('Registro salvo.');
    }
    limparEdicaoRegistro();
    await carregarDados();
  } catch (erro) {
    informarErro('Não foi possível salvar o registro', erro);
  }
});

listaRegistros.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-acao]');
  const item = botao?.closest('[data-id]');
  if (!botao || !item) return;

  const registro = registros.find((entrada) => entrada.id === item.dataset.id);
  if (!registro) return;

  if (botao.dataset.acao === 'editar-registro') {
    iniciarEdicaoRegistro(registro);
  } else if (botao.dataset.acao === 'excluir-registro') {
    solicitarExclusao('Tem certeza de que deseja excluir este registro de humor?', async () => {
      try {
        await excluirRegistro(registro.id);
        informar('Registro excluído.');
        if (registroEmEdicao === registro.id) limparEdicaoRegistro();
        await carregarDados();
      } catch (erro) {
        informarErro('Não foi possível excluir o registro', erro);
      }
    });
  }
});

cancelarEdicaoRegistro.addEventListener('click', limparEdicaoRegistro);

formularioTarefa.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const dados = new FormData(formularioTarefa);
  const titulo = formularioTarefa.elements.titulo.value.trim();
  const icone = dados.get('icone') || 'autocuidado';
  if (!titulo) {
    informar('Informe um título para a tarefa.');
    formularioTarefa.elements.titulo.focus();
    return;
  }
  if (!iconesPermitidos.has(icone)) {
    informar('Selecione um ícone válido para a tarefa.');
    return;
  }
  const tarefa = {
    titulo,
    icone
  };

  try {
    if (tarefaEmEdicao) {
      await atualizarTarefa(tarefaEmEdicao, dadosCompletosTarefa(tarefaEmEdicao, tarefa));
      informar('Tarefa atualizada.');
    } else {
      await criarTarefa(tarefa);
      informar('Tarefa adicionada.');
    }
    limparEdicaoTarefa();
    await carregarDados();
  } catch (erro) {
    informarErro('Não foi possível salvar a tarefa', erro);
  }
});

listaTarefas.addEventListener('change', async (evento) => {
  if (!evento.target.matches('input[data-acao="alternar-tarefa"]')) return;
  const tarefaId = evento.target.closest('[data-id]').dataset.id;

  try {
    await atualizarTarefa(
      tarefaId,
      dadosCompletosTarefa(tarefaId, { concluida: evento.target.checked })
    );
    informar(evento.target.checked ? 'Tarefa marcada como concluída.' : 'Tarefa marcada como não concluída.');
    await carregarDados();
  } catch (erro) {
    evento.target.checked = !evento.target.checked;
    informarErro('Não foi possível atualizar a tarefa', erro);
  }
});

listaTarefas.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-acao]');
  const item = botao?.closest('[data-id]');
  if (!botao || !item) return;

  const tarefa = tarefas.find((entrada) => entrada.id === item.dataset.id);
  if (!tarefa) return;

  if (botao.dataset.acao === 'editar-tarefa') {
    iniciarEdicaoTarefa(tarefa);
  } else if (botao.dataset.acao === 'excluir-tarefa') {
    solicitarExclusao('Tem certeza de que deseja excluir esta tarefa?', async () => {
      try {
        await excluirTarefa(tarefa.id);
        informar('Tarefa excluída.');
        if (tarefaEmEdicao === tarefa.id) limparEdicaoTarefa();
        await carregarDados();
      } catch (erro) {
        informarErro('Não foi possível excluir a tarefa', erro);
      }
    });
  }
});

cancelarEdicaoTarefa.addEventListener('click', limparEdicaoTarefa);

aplicarIcones();
iniciarAcessibilidade(informar);
formularioRegistro.elements.data.value = dataLocalHoje();
carregarDados();
