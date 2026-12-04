async function requisitar(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(caminho, {
      ...opcoes,
      headers: {
        ...(opcoes.body ? { 'Content-Type': 'application/json' } : {}),
        ...opcoes.headers
      }
    });
  } catch {
    throw new Error('Falha de conexão. Verifique sua rede e tente novamente.');
  }

  const payload = await resposta.json();
  if (!resposta.ok) {
    throw new Error(payload.erro || `A solicitação falhou (HTTP ${resposta.status}).`);
  }

  return payload;
}

function enviar(caminho, metodo, corpo) {
  return requisitar(caminho, {
    method: metodo,
    body: JSON.stringify(corpo)
  });
}

export const listarRegistros = () => requisitar('/api/registros');
export const obterRegistro = (id) => requisitar(`/api/registros/${encodeURIComponent(id)}`);
export const criarRegistro = (registro) => enviar('/api/registros', 'POST', registro);
export const atualizarRegistro = (id, registro) => enviar(`/api/registros/${encodeURIComponent(id)}`, 'PUT', registro);
export const excluirRegistro = (id) => requisitar(`/api/registros/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const listarTarefas = () => requisitar('/api/tarefas');
export const obterTarefa = (id) => requisitar(`/api/tarefas/${encodeURIComponent(id)}`);
export const criarTarefa = (tarefa) => enviar('/api/tarefas', 'POST', tarefa);
export const atualizarTarefa = (id, tarefa) => enviar(`/api/tarefas/${encodeURIComponent(id)}`, 'PUT', tarefa);
export const excluirTarefa = (id) => requisitar(`/api/tarefas/${encodeURIComponent(id)}`, { method: 'DELETE' });
