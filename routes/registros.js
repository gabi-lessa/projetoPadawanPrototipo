const express = require('express');
const { randomUUID } = require('node:crypto');
const { readDatabase, updateDatabase } = require('../services/storage');

const router = express.Router();
const humoresPermitidos = new Set(['otimo', 'bem', 'neutro', 'cansado', 'dificil']);

function asyncHandler(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

function dataValida(data) {
  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false;
  }

  const parsed = new Date(`${data}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === data;
}

function validarCamposRegistro(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'O corpo da requisição deve ser um objeto JSON.';
  }
  if (!dataValida(body.data)) {
    return 'Informe uma data válida no formato YYYY-MM-DD.';
  }
  if (!humoresPermitidos.has(body.humor)) {
    return 'Informe um humor válido.';
  }
  if (!Array.isArray(body.atividades) || body.atividades.some((item) => typeof item !== 'string')) {
    return 'Atividades deve ser uma lista de textos.';
  }
  if (typeof body.nota !== 'string') {
    return 'A nota deve ser um texto.';
  }

  return null;
}

router.get('/', asyncHandler(async (_request, response) => {
  const database = await readDatabase();
  const registros = [...database.registros].sort((a, b) => b.data.localeCompare(a.data));
  response.json(registros);
}));

router.post('/', asyncHandler(async (request, response) => {
  const body = request.body;
  const registro = {
    data: body?.data,
    humor: body?.humor,
    atividades: body?.atividades ?? [],
    nota: body?.nota ?? ''
  };
  const validationError = validarCamposRegistro(registro);

  if (validationError) {
    return response.status(400).json({ erro: validationError });
  }

  const criado = await updateDatabase((database) => {
    const novoRegistro = { id: randomUUID(), ...registro };
    database.registros.push(novoRegistro);
    return novoRegistro;
  });

  response.status(201).json(criado);
}));

router.put('/:id', asyncHandler(async (request, response) => {
  const validationError = validarCamposRegistro(request.body);

  if (validationError) {
    return response.status(400).json({ erro: validationError });
  }

  const atualizado = await updateDatabase((database) => {
    const index = database.registros.findIndex((registro) => registro.id === request.params.id);
    if (index === -1) {
      return null;
    }

    const registro = {
      id: request.params.id,
      data: request.body.data,
      humor: request.body.humor,
      atividades: request.body.atividades,
      nota: request.body.nota
    };
    database.registros[index] = registro;
    return registro;
  });

  if (!atualizado) {
    return response.status(404).json({ erro: 'Registro não encontrado.' });
  }

  response.json(atualizado);
}));

router.delete('/:id', asyncHandler(async (request, response) => {
  const removido = await updateDatabase((database) => {
    const index = database.registros.findIndex((registro) => registro.id === request.params.id);
    if (index === -1) {
      return false;
    }

    database.registros.splice(index, 1);
    return true;
  });

  if (!removido) {
    return response.status(404).json({ erro: 'Registro não encontrado.' });
  }

  response.json({ mensagem: 'Registro excluído.' });
}));

module.exports = router;
