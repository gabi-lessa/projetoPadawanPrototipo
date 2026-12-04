const express = require('express');
const { ensureDatabase } = require('./services/storage');
const registrosRouter = require('./routes/registros');
const tarefasRouter = require('./routes/tarefas');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));
app.use('/api/registros', registrosRouter);
app.use('/api/tarefas', tarefasRouter);

app.use((request, response) => {
  response.status(404).json({ erro: 'Rota não encontrada.' });
});

app.use((error, _request, response, _next) => {
  if (error.type === 'entity.parse.failed' || error instanceof SyntaxError) {
    return response.status(400).json({ erro: 'O corpo da requisição contém JSON inválido.' });
  }

  console.error('Erro ao processar requisição:', error);
  response.status(500).json({ erro: 'Erro interno do servidor.' });
});

async function startServer() {
  await ensureDatabase();
  app.listen(port, () => {
    console.log(`Servidor disponível em http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Não foi possível iniciar o servidor:', error);
  process.exitCode = 1;
});
