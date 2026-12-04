const fs = require('node:fs/promises');
const path = require('node:path');

const dataDirectory = path.join(__dirname, '..', 'data');
const databasePath = path.join(dataDirectory, 'db.json');
const initialDatabase = {
  registros: [
    {
      id: 'exemplo-registro',
      data: '2026-12-03',
      humor: 'bem',
      atividades: ['agua', 'leitura'],
      nota: 'Reservei um momento para cuidar de mim.'
    }
  ],
  tarefas: [
    {
      id: 'exemplo-tarefa',
      titulo: 'Fazer uma pausa consciente',
      icone: 'autocuidado',
      concluida: false
    }
  ]
};

let writeQueue = Promise.resolve();

async function ensureDatabase() {
  await fs.mkdir(dataDirectory, { recursive: true });

  try {
    await fs.access(databasePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }

    try {
      await fs.writeFile(databasePath, `${JSON.stringify(initialDatabase, null, 2)}\n`, {
        encoding: 'utf8',
        flag: 'wx'
      });
    } catch (writeError) {
      if (writeError.code !== 'EEXIST') {
        throw writeError;
      }
    }
  }
}

async function readDatabase() {
  await ensureDatabase();
  const contents = await fs.readFile(databasePath, 'utf8');
  const database = JSON.parse(contents);

  if (!Array.isArray(database.registros) || !Array.isArray(database.tarefas)) {
    throw new Error('A estrutura de data/db.json é inválida.');
  }

  return database;
}

async function updateDatabase(update) {
  const operation = writeQueue.then(async () => {
    const database = await readDatabase();
    const result = await update(database);
    const temporaryPath = `${databasePath}.tmp`;

    await fs.writeFile(temporaryPath, `${JSON.stringify(database, null, 2)}\n`, 'utf8');
    await fs.rename(temporaryPath, databasePath);

    return result;
  });

  writeQueue = operation.catch(() => {});
  return operation;
}

module.exports = {
  ensureDatabase,
  readDatabase,
  updateDatabase
};
