# Diário de humor e autocuidado

## Nome do projeto

Diário de humor e autocuidado — Avaliação 03 de Desenvolvimento Web (IFSC).

## Descrição do problema

O projeto oferece um espaço simples para registrar o humor, anotar atividades de autocuidado e acompanhar lembretes pessoais. Os dados ficam em um banco SQLite local, sem necessidade de conta ou serviço externo.

## Funcionalidades implementadas

- Criar, consultar, editar e excluir registros de humor, com data, atividades e nota.
- Criar, consultar, editar, concluir e excluir tarefas de autocuidado.
- Persistir os dados localmente em `data/database.sqlite`; se necessário, importar os dados existentes de `data/db.json`.
- Mostrar mensagens de resultado e erro em uma região `aria-live`.
- Oferecer alto contraste e controles para ampliar ou reduzir o texto, com preferências salvas no navegador.

### Rotas da API REST

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/registros` | Lista os registros do mais recente para o mais antigo. |
| `GET` | `/api/registros/:id` | Consulta um registro; retorna `404` se não existir. |
| `POST` | `/api/registros` | Cria um registro validado. |
| `PUT` | `/api/registros/:id` | Atualiza data, humor, atividades e nota. |
| `DELETE` | `/api/registros/:id` | Exclui um registro. |
| `GET` | `/api/tarefas` | Lista as tarefas. |
| `GET` | `/api/tarefas/:id` | Consulta uma tarefa; retorna `404` se não existir. |
| `POST` | `/api/tarefas` | Cria uma tarefa; usa `autocuidado` como ícone padrão. |
| `PUT` | `/api/tarefas/:id` | Atualiza título, ícone e conclusão. |
| `PATCH` | `/api/tarefas/:id` | Atualiza parcialmente título, ícone e/ou conclusão. |
| `DELETE` | `/api/tarefas/:id` | Exclui uma tarefa. |

As rotas retornam JSON e usam códigos HTTP apropriados, incluindo `400` para dados inválidos e `404` para itens inexistentes.

## Tecnologias utilizadas

- Node.js e Express para o servidor e a API.
- SQLite com `better-sqlite3` para persistência local.
- HTML5 semântico, CSS3 e Vanilla JavaScript ES6+ com módulos.
- `localStorage` somente para preferências de acessibilidade.

## Instalação e execução

1. Instale o Node.js (versão LTS recomendada).
2. Na raiz do projeto, instale as dependências:

   ```bash
   npm install
   ```

3. Inicie o servidor:

   ```bash
   npm start
   ```

4. Acesse [http://localhost:3000](http://localhost:3000). Na primeira inicialização, o servidor cria as tabelas SQLite e garante um exemplo de registro e uma tarefa.

## Avaliação de acessibilidade e usabilidade

Use o **Google Lighthouse** nas ferramentas de desenvolvedor do navegador para avaliar acessibilidade e experiência em dispositivos móveis e desktop. Complemente a verificação com estes testes manuais:

- **Navegação exclusivamente por teclado:** percorra a interface com `Tab` e `Shift+Tab`; acione botões e opções com `Enter` ou `Espaço`; verifique foco visível, ordem lógica e operação do diálogo com `Esc`.
- **Contraste WCAG:** confira texto normal com razão mínima de `4,5:1` e texto grande com `3:1`, além dos limites aplicáveis a componentes e indicadores de foco. Repita a inspeção no tema de alto contraste.
- **Estrutura e anúncios:** confirme landmarks semânticos (`header`, `nav`, `main`, `section` e `footer`), hierarquia de títulos, rótulos dos controles e anúncios de operações pela região `role="status" aria-live="polite"`.
