# Diário de humor e autocuidado

# Autor: Gabriela Lessa de Araújo Souza

## Nome do projeto

Diário de humor e autocuidado — Avaliação 03 de Desenvolvimento Web (IFSC) 2026.2

## Descrição do problema

O projeto oferece um espaço simples para registrar o humor, anotar atividades de autocuidado e acompanhar lembretes pessoais. Os dados ficam em um banco SQLite local, sem necessidade de conta ou serviço externo.

## Funcionalidades implementadas

- Criar, consultar, editar e excluir registros de humor, com data, atividades e nota.
- Criar, consultar, editar, concluir e excluir tarefas de autocuidado.
- Persistir os dados localmente no banco SQLite (data/database.sqlite).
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

A verificação de acessibilidade e usabilidade foi realizada utilizando o **Google Lighthouse** (DevTools do navegador) nos modos desktop e mobile, complementada pelos seguintes testes manuais:

- **Navegação exclusivamente por teclado:** percurso completo da interface com `Tab` e `Shift+Tab`, acionamento de controles com `Enter` e `Espaço`, verificação de foco visível e fechamento de diálogos com `Esc`.
- **Contraste WCAG:** conferência da legibilidade no tema padrão e no modo de alto contraste, respeitando as razões mínimas de contraste (`4,5:1` para texto normal e `3:1` para texto grande) e a visibilidade dos indicadores de foco e seleção.
- **Estrutura semântica e leitor de tela:** revisão dos landmarks (`header`, `nav`, `main`, `section` e `footer`), hierarquia de títulos, associação de rótulos nos formulários e anúncios dinâmicos via `role="status" aria-live="polite"`.
