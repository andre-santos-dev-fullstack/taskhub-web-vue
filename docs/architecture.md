# Arquitetura

Este documento explica como o frontend está organizado e por quê. Os trechos citam arquivos reais
do repositório; quando o código mudar, este texto muda junto.

## Visão geral

```text
           ┌──────────── Views (telas) ────────────┐
           │  modules/*/views/*.vue                 │  apresentação e interação
           └───────┬───────────────────┬────────────┘
                   │                   │
        composables (estado da tela)   stores Pinia (estado compartilhado)
        useProjectList, useTaskList,   useAuthStore, useProjectStore,
        useDashboard                   useToastStore
                   │                   │
           ┌───────┴───────────────────┴────────────┐
           │  serviços por módulo                    │  um por recurso da API
           │  authService, projectService,           │
           │  taskService, userService               │
           └───────────────────┬────────────────────┘
                               │
           ┌───────────────────┴────────────────────┐
           │  services/api.ts + interceptors.ts      │  Axios único: JWT, erros, sessão
           └───────────────────┬────────────────────┘
                               │  /api/v1 (proxy do Vite em desenvolvimento)
                       TaskHub API .NET
```

A regra que atravessa tudo: **componentes não fazem HTTP**. Uma tela chama um serviço (direto ou
por um composable/store), o serviço chama a instância única do Axios, e o Axios trata token e erros
num só lugar.

## Composition API

Todos os componentes usam `<script setup lang="ts">`. O ESLint impõe isso
(`vue/component-api-style: script-setup` e `vue/block-lang: ts` em `eslint.config.ts`), então um
componente em Options API nem passa no lint.

Recursos do Vue 3.5 usados no lugar de padrões mais antigos:

| Recurso | Onde | Em vez de |
|---|---|---|
| `defineModel` | `AppModal`, `FormInput`, `SearchInput` | par `modelValue` + `emit('update:modelValue')` |
| Desestruturação reativa de props com padrão | `AppButton`, `AppLoading`, `FormTextarea` | `withDefaults` |
| `useTemplateRef` | `AppModal`, `AppUserMenu` | `ref` com o mesmo nome do atributo `ref` |
| `useId` | `FormField`, `AppModal`, `TaskInlineSelect` | contadores globais para `id`/`aria-*` |
| Componentes genéricos (`generic="T"`) | `AppDataTable`, `FormSelect`, `TaskInlineSelect` | props tipadas como `unknown` |

**Lógica fora da apresentação.** O que não é desenho fica em funções testáveis isoladamente:

- regras de domínio espelhadas da API em `modules/tasks/utils/taskRules.ts` (transições de status,
  tarefa em aberto/fechada/atrasada);
- cálculo dos indicadores do dashboard em `computeDashboard`, função pura que recebe os dados e o
  instante de referência (`modules/dashboard/services/dashboardService.ts`);
- validação de formulário em `utils/validation.ts`, com regras que devolvem a mensagem ou `null`.

**Composables para estado de uma tela só.** `useProjectList`, `useTaskList` e `useDashboard`
guardam o estado de uma tela (filtros, página, carregando, erro). Ele nasce e morre com a tela;
colocá-lo no Pinia o tornaria global sem necessidade.

`useRouteListQuery` (`src/composables/`) é o padrão comum das listagens:

- os filtros vivem na URL (`?q=&status=&sort=&page=`), então a página sobrevive a recarregar,
  volta como estava pelo botão Voltar e pode ser compartilhada;
- respostas fora de ordem são descartadas por um contador de requisição (digitação rápida não
  deixa a lista com o resultado de uma busca antiga);
- página além do fim (ex.: excluiu o último item da última página) volta para a última existente;
- mudar qualquer filtro volta à página 1.

## Pinia

Pinia guarda **apenas estado compartilhado entre telas**. Todas as stores usam a sintaxe de setup
(função que devolve refs e funções).

| Store | Arquivo | Por que é global |
|---|---|---|
| `useAuthStore` | `modules/auth/stores/authStore.ts` | Usuário e sessão são lidos pelo guard, pela topbar, pelo dashboard e pelo perfil |
| `useProjectStore` | `modules/projects/stores/projectStore.ts` | A lista completa de projetos alimenta o filtro e o formulário de tarefas |
| `useToastStore` | `stores/toast.ts` | Qualquer tela ou store emite avisos; um único `AppToast` os exibe |

**Não há `TaskStore`.** As tarefas aparecem numa tela só (a listagem), então o estado delas fica em
`useTaskList`. Se outra tela passar a ler as mesmas tarefas, é o momento de criar a store.

Detalhes que importam:

- `useProjectStore` carrega uma vez e reaproveita (`ensureLoaded`). Quem cria, edita ou exclui um
  projeto chama `invalidate()`. Cada invalidação abre uma "geração" nova, e uma busca iniciada na
  geração anterior é descartada ao terminar, para que uma resposta em voo durante o logout não
  grave a lista do usuário anterior.
- Ao trocar de usuário, `main.ts` chama `projectStore.$reset()`: nada do usuário anterior fica em
  memória na mesma aba.
- `useAuthStore` não importa o roteador (veja [Autenticação](#autenticação)).

## Vue Router

Rotas em `src/router/index.ts`, carregadas sob demanda (`() => import(...)`), uma por tela.

```text
/                      MainLayout   meta.requiresAuth
├── dashboard          DashboardView
├── projects           (grupo, título "Projetos")
│   ├── ''             ProjectListView      ?q=&status=&sort=&page=
│   └── :id            ProjectDetailView
├── tasks              TaskListView         ?project=&q=&status=&priority=&sort=&page=
├── profile            ProfileView
└── dev/ui             UiShowcaseView       (só em desenvolvimento)
/                      AuthLayout   meta.guestOnly
├── login              LoginView            ?redirect=
└── register           RegisterView
/:pathMatch(.*)*       NotFoundView
```

- **Dois layouts** como rotas-pai: `MainLayout` (sidebar, topbar, conteúdo) e `AuthLayout` (painel
  da marca e formulário). As flags `requiresAuth` e `guestOnly` ficam no `meta` do layout e valem
  para todas as filhas, porque o Vue Router mescla o `meta` dos registros correspondentes.
- **Guard único** (`src/router/guards.ts`): na primeira navegação espera a sessão ser confirmada;
  sem sessão em rota protegida, leva ao login guardando o destino em `?redirect=`; com sessão em
  login/cadastro, leva ao dashboard.
- **Trilha de navegação** (`AppBreadcrumb`) montada a partir dos registros com `meta.title`.
  Projetos é um grupo sem componente com a listagem como filha de caminho vazio: assim o item
  "Projetos" do menu continua ativo na página de detalhes, e a trilha mostra
  "Início › Projetos › Detalhes".
- O dashboard tem caminho próprio (`/dashboard`, com `/` redirecionando), e não vazio: uma filha de
  caminho vazio no nível do layout ficaria "ativa" no menu junto com todas as irmãs.
- **Título da aba** atualizado no `afterEach` a partir de `meta.title`.

## Organização modular

O código é organizado por funcionalidade. Cada módulo tem só as pastas de que precisa:

```text
modules/
├── auth/       services/ stores/ views/
├── dashboard/  components/ composables/ services/ views/
├── profile/    services/ views/
├── projects/   components/ composables/ services/ stores/ views/
└── tasks/      components/ composables/ services/ utils/ views/
```

O que é usado por mais de um módulo fica fora deles:

| Pasta | Conteúdo |
|---|---|
| `components/common` | `AppButton`, `AppModal`, `AppConfirmDialog`, `AppDataTable`, `AppPagination`, `AppToast`, `AppLoading`, `AppEmptyState`, `AppStatusBadge`, `AppAvatar` |
| `components/forms` | `FormField` (rótulo, erro e dica ligados por `aria-describedby`) e os controles que o usam: `FormInput`, `FormTextarea`, `FormSelect`, `SearchInput` |
| `components/layout` | `AppSidebar`, `AppTopbar`, `AppBreadcrumb`, `AppUserMenu` |
| `config` | `env.ts` (variáveis de ambiente validadas), `limits.ts` (limites de campo da API), `navigation.ts` (menu) |
| `services` | Axios, interceptors, erro padrão, token, paginação |
| `types` | `api.ts` (contratos da API) e `ui.ts` (tipos de interface) |
| `utils` | formatação, datas, validação, rótulos e cores dos enums, URL |

Dependências entre módulos são poucas e numa só direção: `tasks` lê projetos pela `useProjectStore`,
`dashboard` usa os serviços de `projects` e `tasks`, `profile` reaproveita `authService.me()`. O
módulo `auth` não depende de nenhum outro: a limpeza da store de projetos ao trocar de usuário é
ligada no `main.ts`.

### Identidade visual

Todos os valores de estilo estão em `src/assets/styles/_tokens.scss`: cores, tipografia,
espaçamentos, bordas, sombras, breakpoints, medidas de layout e durações. `_theme.scss` aplica os
tokens às variáveis do Bootstrap antes de importá-lo, então `.btn-primary`, formulários e tabelas
já saem na paleta. Os componentes leem os mesmos tokens com
`@use '@/assets/styles/tokens' as *` nos estilos `scoped`.

A cor principal (coral `#D2412F`) e a secundária (teal `#0B7C7A`) foram escolhidas com contraste de
pelo menos 4,5:1 contra branco (WCAG AA). O coral mais claro (`#F26B5B`) fica só em detalhes
decorativos.

## Serviços HTTP

### Instância única e serviços por recurso

`src/services/api.ts` cria o único Axios da aplicação, com a URL base de `config/env.ts`. Cada
módulo tem o seu serviço, com um método por endpoint e os tipos de `types/api.ts`:

| Serviço | Endpoints |
|---|---|
| `authService` | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| `userService` | `GET /auth/me` (via `authService`), `PUT /auth/me` |
| `projectService` | `GET/POST /projects`, `GET/PUT/DELETE /projects/{id}` |
| `taskService` | `GET/POST /projects/{projectId}/tasks`, `PUT/DELETE .../{taskId}`, `PATCH .../status`, `PATCH .../priority` |

Os contratos em `types/api.ts` foram escritos a partir do código da API (DTOs de
`TaskHub.Application`), não inventados: JSON em camelCase, enums pelo nome (`"InProgress"`), datas
em ISO 8601. Os enums são arrays `as const` dos quais os tipos derivam, para servir também de
opções de select e de validação dos parâmetros lidos da URL.

### Interceptors

`src/services/interceptors.ts`:

- **Requisição:** anexa `Authorization: Bearer {token}` quando há sessão salva, exceto em
  `/auth/login` e `/auth/register` (públicos), para que o 401 de uma senha errada não seja tomado
  por sessão expirada.
- **Resposta com erro:** converte qualquer falha num `ApiError` (`src/services/apiError.ts`). Telas
  e stores tratam esse tipo, nunca o `AxiosError`.
- **401 numa requisição que levava token:** limpa o token e chama o tratador de sessão expirada
  registrado pelo `main.ts`.

### Erros padronizados

A API responde erros em ProblemDetails (RFC 9457) com dois campos extras: `code`, estável, e
`traceId`. O `ApiError` guarda:

| Campo | Origem |
|---|---|
| `kind` | `validation` (400), `unauthorized` (401), `forbidden` (403), `notFound` (404), `conflict` (409), `server` (5xx), `network` (sem resposta, 502, 503, 504), `unknown` |
| `message` | `detail` da API; em 5xx e falha de rede, uma mensagem própria (o texto da API para 500 é genérico) |
| `code` | Ex.: `task.invalid_status_transition`, `user.email_in_use` |
| `fieldErrors` | `errors` da validação, por campo em camelCase |
| `traceId` | Para correlacionar com o log da API |

502, 503 e 504 contam como falha de conexão: vêm do proxy ou gateway à frente da API, quando ela
não respondeu, e não de uma falha dentro dela.

Como cada status aparece na tela:

| Status | Comportamento |
|---|---|
| 400 | Erros por campo vão para os campos do formulário; sem campo, alerta no topo do formulário |
| 401 | No login: "E-mail ou senha inválidos."; em requisição autenticada: aviso de sessão expirada e volta ao login |
| 403 | Estado próprio "Sem acesso a este projeto" (sem botão de tentar de novo) |
| 404 | Estado próprio "Projeto não encontrado"; `/auth/me` com 404 encerra a sessão |
| 409 | Aviso com a mensagem da API (ex.: transição inválida, projeto arquivado, e-mail já cadastrado no campo de e-mail) |
| 5xx e rede | Mensagem genérica e botão "Tentar novamente" |

### Validação antes da API

`config/limits.ts` espelha os limites da API (nome do projeto até 150 caracteres, título da tarefa
até 200, senha de 8 a 128 com maiúscula, minúscula e dígito, ...). O formulário avisa antes de
enviar, mas a API continua sendo a fonte da verdade: o erro dela é mostrado nos mesmos campos.

As regras de estado da tarefa também são espelhadas para a interface só oferecer o que a API
aceita: o seletor de status mostra apenas as transições permitidas a partir do status atual, e
tarefa concluída ou cancelada tem edição e prioridade bloqueadas até ser reaberta.

## Autenticação

A TaskHub API emite um JWT de acesso no `POST /api/v1/auth/login` e o espera no cabeçalho
`Authorization: Bearer {token}`. Não há refresh token: quando o JWT vence, o usuário entra de novo.

### Fluxo

| Peça | Arquivo | Papel |
|---|---|---|
| `authService` | `src/modules/auth/services/authService.ts` | Chama `/auth/register`, `/auth/login` e `/auth/me` |
| `useAuthStore` | `src/modules/auth/stores/authStore.ts` | Usuário, expiração, login, cadastro, logout e restauração da sessão |
| `tokenStorage` | `src/services/tokenStorage.ts` | Guarda token e expiração no `sessionStorage` |
| Interceptors | `src/services/interceptors.ts` | Anexam o Bearer; em 401 de requisição autenticada, encerram a sessão |
| `authGuard` | `src/router/guards.ts` | `requiresAuth` leva ao login; `guestOnly` leva ao dashboard |

1. **Login:** a store recebe `accessToken`, `expiresAt` e `user`, salva os dois primeiros no
   `sessionStorage` e agenda o fim da sessão para `expiresAt`.
2. **Cadastro:** a API não devolve token no cadastro, então a tela faz o login em seguida. Se esse
   login falhar, leva à tela de login com o aviso de que a conta foi criada, em vez de deixar o
   reenvio do formulário bater em "e-mail já cadastrado".
3. **Recarga da página:** na primeira navegação, o guard espera `restoreSession()`, que lê o token
   salvo e o confirma em `GET /auth/me`. O endpoint lê o usuário do banco, então um token ainda
   válido de um usuário removido é recusado (404) e a sessão é descartada.
4. **Expiração:** pelo agendamento ou por um 401 da API, `expireSession()` limpa a sessão, mostra
   um aviso e volta ao login com `?redirect=` apontando para a página em que o usuário estava.
5. **Logout:** apaga o token local. A API não tem endpoint de logout nem lista de revogação: o JWT
   continua válido até `expiresAt` para quem já o tiver copiado.

O `?redirect=` só aceita caminhos internos (`/projects`), nunca `//host` ou URLs absolutas, para não
virar um redirecionamento aberto (`src/utils/redirect.ts`).

A store não importa o roteador. O `main.ts` registra, via `onSessionExpired`, o que fazer quando a
sessão cai; isso evita a dependência circular store → router → guard → store.

### Por que `sessionStorage`, e quais são os riscos

Guardar um token de acesso no navegador é uma troca consciente para um projeto de portfólio:

- **XSS lê o token.** Qualquer script que rode na página, por uma falha de XSS ou uma dependência
  comprometida, consegue ler o `sessionStorage` e usar o token em outro lugar até ele vencer.
  A proteção completa seria um cookie `HttpOnly` + `Secure` + `SameSite` emitido pela API, que o
  JavaScript não lê; a TaskHub API devolve o token no corpo da resposta, então essa opção não está
  disponível sem mudar a API.
- **Por que não `localStorage`:** o `sessionStorage` some ao fechar a aba e não é compartilhado
  entre abas, o que encurta a janela em que um token vazado ainda está no disco.
- **Por que não só memória:** o token se perderia a cada recarga da página, obrigando novo login.
- **Mitigações aplicadas:** o token expira em 60 minutos (configuração da API), a aplicação
  descarta tokens vencidos ao ler o storage, não usa `v-html` e não injeta scripts de terceiros.
- **O que um ambiente de produção acrescentaria:** Content Security Policy restritiva, cookie
  `HttpOnly` com proteção CSRF e refresh token rotativo, com revogação no servidor.

## Decisões e limitações conhecidas

- **Dashboard calculado no cliente.** A API não tem endpoint de resumo nem listagem global de
  tarefas. O dashboard busca todos os projetos e, de cada um, todas as páginas de tarefas (no máximo
  4 requisições simultâneas), e calcula os indicadores com `computeDashboard`. O custo cresce com o
  número de projetos, o que pesa mais para um Admin, que vê os projetos de todos os usuários. Para
  volumes grandes, o caminho certo é um endpoint de resumo na API.
- **Tarefas listadas por projeto.** Pelo mesmo motivo, a tela de tarefas exige um projeto no
  filtro (padrão: o ativo atualizado mais recentemente). Busca, filtros, ordenação e paginação são
  feitos pela API.
- **"Atrasada" é derivado.** A API não expõe esse indicador: uma tarefa está atrasada quando está em
  aberto (a fazer ou em andamento) e o prazo já passou.
- **Expiração pelo relógio local.** `expiresAt` vem da API em horário absoluto e é comparado com o
  relógio do navegador. Com o relógio do computador muito adiantado, a sessão pode ser encerrada
  antes do tempo; atrasado, a API recusa o token e o 401 encerra a sessão do mesmo jeito.
- **Sem CORS na API.** Em desenvolvimento, o proxy do Vite resolve. Em produção, frontend e API
  precisam ficar na mesma origem (um proxy reverso repassando `/api`), ou a API precisa habilitar
  CORS para a origem do frontend.
- **Sem testes automatizados** no frontend nesta versão. As regras mais sensíveis estão em funções
  puras (`computeDashboard`, `taskRules`, `validation`, `safeRedirect`), prontas para Vitest.
