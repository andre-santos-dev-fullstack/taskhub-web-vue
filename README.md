# TaskHub Web (Vue)

Frontend em Vue 3 e TypeScript da [TaskHub API .NET](https://github.com/andre-santos-dev-fullstack/andre-santos-dev-fullstack-taskhub-api-dotnet):
gestão de projetos e tarefas com autenticação JWT, painel de indicadores e interface responsiva.

## Objetivo

Projeto de portfólio para entrevistas técnicas. Mostra, num caso real e integrado a uma API
existente:

- Vue 3 com Composition API e `<script setup>` em todos os componentes;
- estado compartilhado com Pinia, usado só onde há compartilhamento de verdade;
- autenticação JWT com guards de rota, interceptors do Axios e controle de sessão;
- integração REST com tratamento padronizado de erros (ProblemDetails, RFC 9457);
- componentização, organização por funcionalidade e identidade visual por tokens SCSS.

Nada aqui é simulado: todos os dados vêm da API, e as regras de negócio exibidas na tela (transições
de status, tarefa fechada não editável, projeto arquivado sem novas tarefas) são as da API.

## Tecnologias

| Camada | Ferramenta |
|---|---|
| Framework | Vue 3.5 (Composition API, `<script setup>`) |
| Linguagem | TypeScript 6 (sem `any`, contratos tipados) |
| Build | Vite 8 |
| Estado | Pinia 4 |
| Rotas | Vue Router 5 |
| HTTP | Axios 1 |
| Interface | Bootstrap 5.3 com SCSS (Sass 1.x), ícones Lucide, fonte Inter |
| Qualidade | ESLint 10 (eslint-plugin-vue, typescript-eslint), Prettier 3, vue-tsc |

## Arquitetura

```text
Views (telas)  →  composables (estado da tela) / stores Pinia (estado compartilhado)
               →  serviços por módulo (authService, projectService, taskService, userService)
               →  Axios único com interceptors (JWT, erros, sessão expirada)
               →  TaskHub API .NET (/api/v1)
```

- **Componentes não fazem HTTP.** Chamam serviços, direto ou por um composable ou store.
- **Pinia só para o que é compartilhado:** sessão (`useAuthStore`), lista de projetos usada pelas
  tarefas (`useProjectStore`) e avisos (`useToastStore`). O estado de cada tela fica num composable.
- **Filtros das listagens na URL:** recarregar, voltar e compartilhar o link mantêm a busca, os
  filtros e a página.
- **Erros padronizados:** toda falha vira um `ApiError` com tipo (`validation`, `conflict`, ...),
  código estável da API e erros por campo.

Detalhes, decisões e limitações em [docs/architecture.md](docs/architecture.md).

## Estrutura de pastas

```text
src/
├── assets/styles/      tokens SCSS, tema do Bootstrap, estilos globais
├── components/
│   ├── common/         AppButton, AppModal, AppConfirmDialog, AppDataTable, AppPagination,
│   │                   AppToast, AppLoading, AppEmptyState, AppStatusBadge, AppAvatar
│   ├── forms/          FormField, FormInput, FormTextarea, FormSelect, SearchInput
│   └── layout/         AppSidebar, AppTopbar, AppBreadcrumb, AppUserMenu
├── composables/        useRouteListQuery (listagem paginada com filtros na URL)
├── config/             variáveis de ambiente, limites de campo da API, menu
├── layouts/            MainLayout, AuthLayout
├── modules/
│   ├── auth/           login, cadastro, sessão (service, store, views)
│   ├── dashboard/      indicadores e atividade recente
│   ├── profile/        perfil do usuário
│   ├── projects/       listagem, detalhes, formulário, exclusão, store de projetos
│   └── tasks/          listagem por projeto, formulário, status e prioridade na linha
├── router/             rotas e guard de autenticação
├── services/           Axios, interceptors, ApiError, token, paginação
├── stores/             toast
├── types/              contratos da API e tipos de interface
├── utils/              formatação, datas, validação, rótulos, URL
├── views/              NotFoundView e a vitrine de componentes (só em desenvolvimento)
├── App.vue
└── main.ts
```

## Configuração

### Requisitos

- Node.js 22.18+ ou 24.12+
- TaskHub API .NET rodando (veja o README da API)

### Variáveis de ambiente

Para sobrescrever na sua máquina, crie `.env.local` (vale para todos os modos e é ignorado pelo
git). Referência completa em `.env.example`.

| Variável | Arquivo | Uso | Padrão |
|---|---|---|---|
| `VITE_API_BASE_URL` | `.env.development`, `.env.production` | URL base usada pelo Axios no navegador | `/api/v1` |
| `API_PROXY_TARGET` | `.env` | Para onde `npm run dev` e `npm run preview` repassam `/api` (não entra no bundle) | `http://localhost:5201` |

## Como executar

```bash
npm install
npm run dev
```

A aplicação abre em http://localhost:5173. Crie uma conta na tela de cadastro, ou entre com um
usuário já existente na API.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com proxy para a API |
| `npm run build` | Checagem de tipos (`vue-tsc`) e build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente (com o mesmo proxy) |
| `npm run lint` / `npm run lint:fix` | ESLint |
| `npm run format` / `npm run format:check` | Prettier |

Em desenvolvimento, `/dev/ui` mostra a vitrine dos componentes e da paleta. Essa rota não existe no
build de produção.

## Integração com a TaskHub API .NET

| Recurso | Endpoints usados |
|---|---|
| Autenticação | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Perfil | `GET /auth/me`, `PUT /auth/me` |
| Projetos | `GET /projects` (busca, status, ordenação, paginação), `POST /projects`, `GET/PUT/DELETE /projects/{id}` |
| Tarefas | `GET /projects/{id}/tasks` (busca, status, prioridade, ordenação, paginação), `POST`, `PUT`, `PATCH .../status`, `PATCH .../priority`, `DELETE` |

- **CORS:** a API não habilita CORS. Em desenvolvimento, o Vite faz proxy de `/api` e o navegador
  enxerga uma única origem. Com `dotnet run` (perfil `http`, porta 5201) não é preciso configurar
  nada; com o Docker Compose da API (porta 8080), use
  `API_PROXY_TARGET=http://localhost:8080` no `.env.local`. Em produção, publique
  frontend e API na mesma origem (proxy reverso repassando `/api`) ou habilite CORS na API.
- **JWT:** enviado em `Authorization: Bearer {token}`, guardado no `sessionStorage` (riscos e
  motivos em [docs/architecture.md](docs/architecture.md#por-que-sessionstorage-e-quais-são-os-riscos)).
  Não há refresh token: ao vencer (60 minutos, configuração da API), a aplicação avisa e volta ao
  login mantendo a página de destino.
- **Contratos:** `src/types/api.ts` foi escrito a partir dos DTOs da API; enums trafegam pelo nome e
  datas em ISO 8601.

## Telas disponíveis

| Tela | Rota | O que faz |
|---|---|---|
| Login | `/login` | Validação, erro da API, carregamento, volta à página pedida após entrar |
| Cadastro | `/register` | Nome, e-mail, senha com as regras da API e confirmação; entra em seguida |
| Dashboard | `/dashboard` | Total de projetos e tarefas, pendentes, concluídas, atrasadas; projetos e tarefas recentes |
| Projetos | `/projects` | Busca, filtro por status, ordenação, paginação, criar, editar e excluir |
| Detalhes do projeto | `/projects/:id` | Descrição, datas, editar, arquivar, excluir, atalho para as tarefas |
| Tarefas | `/tasks` | Por projeto: busca, filtros por status e prioridade, ordenação, paginação; criar, editar, mudar status e prioridade na própria linha, excluir |
| Perfil | `/profile` | Dados da conta e edição do nome (pelo menu do usuário, no canto superior) |

Todas as telas têm estados de carregamento, vazio e erro, confirmação antes de excluir, avisos de
sucesso e erro sem `alert()` do navegador, e layout responsivo.

## Documentação

- [docs/architecture.md](docs/architecture.md): Composition API, Pinia, Vue Router, organização
  modular, serviços HTTP, autenticação, decisões e limitações conhecidas.
