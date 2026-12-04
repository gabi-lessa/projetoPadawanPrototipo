const express = require('express');
const { randomUUID } = require('node:crypto');
const { readDatabase, updateDatabase } = require('../services/storage');

const router = express.Router();

function asyncHandler(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

function validarTitulo(titulo) {
  return typeof titulo === 'string' && titulo.trim().length > 0;
}

router.get('/', asyncHandler(async (_request, response) => {
  const database = await readDatabase();
  response.json(database.tarefas);
}));

router.post('/', asyncHandler(async (request, response) => {
  const { titulo, icone } = request.body || {};
  if (!validarTitulo(titulo)) {
    return response.status(400).json({ erro: 'O título da tarefa é obrigatório.' });
  }
  if (icone !== undefined && (typeof icone !== 'string' || icone.trim().length === 0)) {
    return response.status(400).json({ erro: 'O ícone deve ser um texto não vazio.' });
  }

  const criada = await updateDatabase((database) => {
    const novaTarefa = {
      id: randomUUID(),
      titulo: titulo.trim(),
      icone: icone?.trim() || 'autocuidado',
      concluida: false
    };
    database.tarefas.push(novaTarefa);
    return novaTarefa;
  });

  response.status(201).json(criada);
}));

router.patch('/:id', asyncHandler(async (request, response) => {
  const body = request.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ erro: 'O corpo da requisição deve ser um objeto JSON.' });
  }

  const allowedFields = ['titulo', 'icone', 'concluida'];
  const fields = Object.keys(body);
  if (fields.length === 0 || fields.some((field) => !allowedFields.includes(field))) {
    return response.status(400).json({ erro: 'Informe campos válidos para atualizar a tarefa.' });
  }
  if (Object.hasOwn(body, 'titulo') && !validarTitulo(body.titulo)) {
    return response.status(400).json({ erro: 'O título da tarefa deve ser um texto não vazio.' });
  }
  if (Object.hasOwn(body, 'icone') && (typeof body.icone !== 'string' || body.icone.trim().length === 0)) {
    return response.status(400).json({ erro: 'O ícone deve ser um texto não vazio.' });
  }
  if (Object.hasOwn(body, 'concluida') && typeof body.concluida !== 'boolean') {
    return response.status(400).json({ erro: 'A conclusão deve ser verdadeiro ou falso.' });
  }

  const atualizada = await updateDatabase((database) => {
    const tarefa = database.tarefas.find((item) => item.id === request.params.id);
    if (!tarefa) {
      return null;
    }

    if (Object.hasOwn(body, 'titulo')) tarefa.titulo = body.titulo.trim();
    if (Object.hasOwn(body, 'icone')) tarefa.icone = body.icone.trim();
    if (Object.hasOwn(body, 'concluida')) tarefa.concluida = body.concluida;
    return { ...tarefa };
  });

  if (!atualizada) {
    return response.status(404).json({ erro: 'Tarefa não encontrada.' });
  }

  response.json(atualizada);
}));

router.delete('/:id', asyncHandler(async (request, response) => {
  const removida = await updateDatabase((database) => {
    const index = database.tarefas.findIndex((tarefa) => tarefa.id === request.params.id);
    if (index === -1) {
      return false;
    }

    database.tarefas.splice(index, 1);
    return true;
  });

  if (!removida) {
    return response.status(404).json({ erro: 'Tarefa não encontrada.' });
  }

  response.json({ mensagem: 'Tarefa excluída.' });
}));

module.exports = router;
