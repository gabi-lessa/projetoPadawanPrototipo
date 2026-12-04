const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

const dataDirectory = path.join(__dirname, '..', 'data');
const databasePath = path.join(dataDirectory, 'database.sqlite');
const legacyPath = path.join(dataDirectory, 'db.json');
const registroExemplo = {
  id: 'exemplo-registro',
  data: '2026-12-03',
  humor: 'bem',
  atividades: ['agua', 'leitura'],
  nota: 'Reservei um momento para cuidar de mim.'
};
const tarefaExemplo = {
  id: 'exemplo-tarefa',
  titulo: 'Fazer uma pausa consciente',
  icone: 'autocuidado',
  concluida: false
};

let database;
let statements;

function readLegacyData() {
  const legacy = JSON.parse(fs.readFileSync(legacyPath, 'utf8'));
  if (!legacy || !Array.isArray(legacy.registros) || !Array.isArray(legacy.tarefas)) {
    throw new Error('A estrutura de data/db.json é inválida; os dados não foram migrados.');
  }
  return legacy;
}

function insertLegacyRegistro(insert, registro) {
  if (
    !registro ||
    typeof registro.id !== 'string' ||
    typeof registro.data !== 'string' ||
    typeof registro.humor !== 'string' ||
    !Array.isArray(registro.atividades)
  ) {
    throw new Error('Um registro legado não tem os campos necessários para a migração.');
  }
  insert.run(
    registro.id,
    registro.data,
    registro.humor,
    JSON.stringify(registro.atividades),
    typeof registro.nota === 'string' ? registro.nota : ''
  );
}

function insertLegacyTarefa(insert, tarefa) {
  if (
    !tarefa ||
    typeof tarefa.id !== 'string' ||
    typeof tarefa.titulo !== 'string' ||
    typeof tarefa.icone !== 'string'
  ) {
    throw new Error('Uma tarefa legada não tem os campos necessários para a migração.');
  }
  insert.run(
    tarefa.id,
    tarefa.titulo,
    tarefa.icone,
    tarefa.concluida ? 1 : 0
  );
}

function ensureDatabase() {
  if (database) return;

  fs.mkdirSync(dataDirectory, { recursive: true });
  database = new Database(databasePath);
  database.pragma('journal_mode = WAL');
  database.exec(`
    CREATE TABLE IF NOT EXISTS registros (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      humor TEXT NOT NULL,
      atividades TEXT NOT NULL,
      nota TEXT
    );
    CREATE TABLE IF NOT EXISTS tarefas (
      id TEXT PRIMARY KEY,
      titulo TEXT NOT NULL,
      icone TEXT NOT NULL,
      concluida INTEGER NOT NULL DEFAULT 0
    );
  `);

  const inserirRegistro = database.prepare(`
    INSERT INTO registros (id, data, humor, atividades, nota)
    VALUES (?, ?, ?, ?, ?)
  `);
  const inserirTarefa = database.prepare(`
    INSERT INTO tarefas (id, titulo, icone, concluida)
    VALUES (?, ?, ?, ?)
  `);
  const registrosVazios = database.prepare('SELECT COUNT(*) AS total FROM registros').get().total === 0;
  const tarefasVazias = database.prepare('SELECT COUNT(*) AS total FROM tarefas').get().total === 0;
  const legado = fs.existsSync(legacyPath) ? readLegacyData() : null;

  const inicializarDados = database.transaction(() => {
    if (registrosVazios) {
      const exemplos = legado?.registros.length ? legado.registros : [registroExemplo];
      exemplos.forEach((registro) => insertLegacyRegistro(inserirRegistro, registro));
    }
    if (tarefasVazias) {
      const exemplos = legado?.tarefas.length ? legado.tarefas : [tarefaExemplo];
      exemplos.forEach((tarefa) => insertLegacyTarefa(inserirTarefa, tarefa));
    }
  });
  inicializarDados();

  if (legado) {
    fs.unlinkSync(legacyPath);
  }

  statements = {
    listarRegistros: database.prepare('SELECT * FROM registros ORDER BY data DESC, rowid DESC'),
    obterRegistro: database.prepare('SELECT * FROM registros WHERE id = ?'),
    inserirRegistro,
    atualizarRegistro: database.prepare(`
      UPDATE registros
      SET data = ?, humor = ?, atividades = ?, nota = ?
      WHERE id = ?
    `),
    excluirRegistro: database.prepare('DELETE FROM registros WHERE id = ?'),
    listarTarefas: database.prepare('SELECT * FROM tarefas ORDER BY rowid'),
    obterTarefa: database.prepare('SELECT * FROM tarefas WHERE id = ?'),
    inserirTarefa,
    atualizarTarefa: database.prepare(`
      UPDATE tarefas
      SET titulo = ?, icone = ?, concluida = ?
      WHERE id = ?
    `),
    excluirTarefa: database.prepare('DELETE FROM tarefas WHERE id = ?')
  };
}

function mapearRegistro(row) {
  if (!row) return null;
  return {
    id: row.id,
    data: row.data,
    humor: row.humor,
    atividades: JSON.parse(row.atividades),
    nota: row.nota ?? ''
  };
}

function mapearTarefa(row) {
  if (!row) return null;
  return {
    id: row.id,
    titulo: row.titulo,
    icone: row.icone,
    concluida: Boolean(row.concluida)
  };
}

function listarRegistros() {
  ensureDatabase();
  return statements.listarRegistros.all().map(mapearRegistro);
}

function obterRegistro(id) {
  ensureDatabase();
  return mapearRegistro(statements.obterRegistro.get(id));
}

function criarRegistro(registro) {
  ensureDatabase();
  statements.inserirRegistro.run(
    registro.id,
    registro.data,
    registro.humor,
    JSON.stringify(registro.atividades),
    registro.nota
  );
  return obterRegistro(registro.id);
}

function atualizarRegistro(id, registro) {
  ensureDatabase();
  const existente = statements.obterRegistro.get(id);
  if (!existente) return null;

  statements.atualizarRegistro.run(
    registro.data,
    registro.humor,
    JSON.stringify(registro.atividades),
    registro.nota,
    id
  );
  return obterRegistro(id);
}

function excluirRegistro(id) {
  ensureDatabase();
  return statements.excluirRegistro.run(id).changes > 0;
}

function listarTarefas() {
  ensureDatabase();
  return statements.listarTarefas.all().map(mapearTarefa);
}

function obterTarefa(id) {
  ensureDatabase();
  return mapearTarefa(statements.obterTarefa.get(id));
}

function criarTarefa(tarefa) {
  ensureDatabase();
  statements.inserirTarefa.run(
    tarefa.id,
    tarefa.titulo,
    tarefa.icone,
    tarefa.concluida ? 1 : 0
  );
  return obterTarefa(tarefa.id);
}

function atualizarTarefa(id, alteracoes) {
  ensureDatabase();
  const existente = obterTarefa(id);
  if (!existente) return null;

  const tarefa = { ...existente, ...alteracoes };
  statements.atualizarTarefa.run(
    tarefa.titulo,
    tarefa.icone,
    tarefa.concluida ? 1 : 0,
    id
  );
  return obterTarefa(id);
}

function excluirTarefa(id) {
  ensureDatabase();
  return statements.excluirTarefa.run(id).changes > 0;
}

module.exports = {
  ensureDatabase,
  listarRegistros,
  obterRegistro,
  criarRegistro,
  atualizarRegistro,
  excluirRegistro,
  listarTarefas,
  obterTarefa,
  criarTarefa,
  atualizarTarefa,
  excluirTarefa
};
