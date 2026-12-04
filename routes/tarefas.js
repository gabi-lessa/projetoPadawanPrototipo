const express = require('express');
const { randomUUID } = require('node:crypto');
const storage = require('../services/storage');

const router = express.Router();
const iconesPermitidos = new Set([
  'agua',
  'leitura',
  'movimento',
  'natureza',
  'descanso',
  'alimentacao',
  'musica',
  'respiracao',
  'conexao',
  'criatividade',
  'autocuidado'
]);

function asyncHandler(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

function validarCamposTarefa(body, exigirTodos = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'O corpo da requisição deve ser um objeto JSON.';
  }

  const campos = Object.keys(body);
  const permitidos = new Set(['titulo', 'icone', 'concluida']);
  if (campos.length === 0 || campos.some((campo) => !permitidos.has(campo))) {
    return 'Informe campos válidos para atualizar a tarefa.';
  }
  if (
    exigirTodos &&
    !['titulo', 'icone', 'concluida'].every((campo) => Object.hasOwn(body, campo))
  ) {
    return 'Informe título, ícone e conclusão para atualizar a tarefa.';
  }
  if (Object.hasOwn(body, 'titulo') && (typeof body.titulo !== 'string' || !body.titulo.trim())) {
    return 'O título da tarefa é obrigatório.';
  }
  if (
    Object.hasOwn(body, 'icone') &&
    (typeof body.icone !== 'string' || !iconesPermitidos.has(body.icone.trim()))
  ) {
    return 'Selecione um ícone válido.';
  }
  if (Object.hasOwn(body, 'concluida') && typeof body.concluida !== 'boolean') {
    return 'A conclusão deve ser verdadeiro ou falso.';
  }

  return null;
}

router.get('/', asyncHandler(async (_request, response) => {
  response.json(storage.listarTarefas());
}));

router.get('/:id', asyncHandler(async (request, response) => {
  const tarefa = storage.obterTarefa(request.params.id);
  if (!tarefa) {
    return response.status(404).json({ erro: 'Tarefa não encontrada.' });
  }
  response.json(tarefa);
}));

router.post('/', asyncHandler(async (request, response) => {
  const body = request.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ erro: 'O corpo da requisição deve ser um objeto JSON.' });
  }
  if (typeof body.titulo !== 'string' || !body.titulo.trim()) {
    return response.status(400).json({ erro: 'O título da tarefa é obrigatório.' });
  }

  const icone = body.icone === undefined ? 'autocuidado' : body.icone;
  if (typeof icone !== 'string' || !iconesPermitidos.has(icone.trim())) {
    return response.status(400).json({ erro: 'Selecione um ícone válido.' });
  }

  const criada = storage.criarTarefa({
    id: randomUUID(),
    titulo: body.titulo.trim(),
    icone: icone.trim(),
    concluida: false
  });
  response.status(201).json(criada);
}));

function criarAtualizador(exigirTodos) {
  return asyncHandler(async (request, response) => {
    const validationError = validarCamposTarefa(request.body, exigirTodos);
    if (validationError) {
      return response.status(400).json({ erro: validationError });
    }

    const alteracoes = { ...request.body };
    if (typeof alteracoes.titulo === 'string') alteracoes.titulo = alteracoes.titulo.trim();
    if (typeof alteracoes.icone === 'string') alteracoes.icone = alteracoes.icone.trim();

    const atualizada = storage.atualizarTarefa(request.params.id, alteracoes);
    if (!atualizada) {
      return response.status(404).json({ erro: 'Tarefa não encontrada.' });
    }
    response.json(atualizada);
  });
}

router.put('/:id', criarAtualizador(true)); // exige todos os campos
router.patch('/:id', criarAtualizador(false)); // aceita atualização parcial

router.delete('/:id', asyncHandler(async (request, response) => {
  if (!storage.excluirTarefa(request.params.id)) {
    return response.status(404).json({ erro: 'Tarefa não encontrada.' });
  }
  response.json({ mensagem: 'Tarefa excluída.' });
}));

module.exports = router;
