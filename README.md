# TaskHub Web (Vue)

Frontend em Vue 3 + TypeScript da [TaskHub API .NET](https://github.com/andre-santos-dev-fullstack/andre-santos-dev-fullstack-taskhub-api-dotnet):
gestão de projetos e tarefas com autenticação JWT.

> Em desenvolvimento. Prontos: layout, identidade visual, login e cadastro com JWT, dashboard e
> projetos. Tarefas e perfil entram nas próximas etapas.

A autenticação e os riscos de guardar o token no navegador estão em
[docs/architecture.md](docs/architecture.md#autenticação).

## Tecnologias

Vue 3 (Composition API, `<script setup>`), TypeScript, Vite, Pinia, Vue Router, Axios,
Bootstrap 5 com SCSS, Lucide Icons, ESLint e Prettier.

## Requisitos

- Node.js 22.18+ ou 24.12+
- TaskHub API .NET rodando localmente (veja o README da API)

## Configuração

As variáveis ficam em `.env.development` e `.env.production`; para sobrescrever localmente, crie
`.env.development.local` (ignorado pelo git). Referência completa em `.env.example`.

| Variável | Uso | Padrão |
|---|---|---|
| `VITE_API_BASE_URL` | URL base usada pelo Axios no navegador | `/api/v1` |
| `API_PROXY_TARGET` | Para onde o servidor de desenvolvimento repassa `/api` | `http://localhost:5201` |

A API não habilita CORS. Por isso, em desenvolvimento o Vite faz proxy de `/api` para a API, e o
navegador enxerga uma única origem. `5201` é o perfil `http` do `dotnet run`; com o Docker Compose
da API, use `API_PROXY_TARGET=http://localhost:8080`.

## Como executar

```bash
npm install
npm run dev
```

A aplicação abre em http://localhost:5173.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com proxy para a API |
| `npm run build` | Checagem de tipos (`vue-tsc`) e build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` / `npm run lint:fix` | ESLint |
| `npm run format` / `npm run format:check` | Prettier |
