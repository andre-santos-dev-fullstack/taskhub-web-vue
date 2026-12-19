# Arquitetura

> Documento em construção: esta versão cobre a autenticação. As seções sobre Composition API,
> Pinia, Vue Router, organização modular e serviços HTTP entram na Etapa 7.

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
2. **Recarga da página:** na primeira navegação, o guard espera `restoreSession()`, que lê o token
   salvo e o confirma em `GET /auth/me`. O endpoint lê o usuário do banco, então um token ainda
   válido de um usuário removido é recusado (404) e a sessão é descartada.
3. **Expiração:** pelo agendamento ou por um 401 da API, `expireSession()` limpa a sessão, mostra
   um aviso e volta ao login com `?redirect=` apontando para a página em que o usuário estava.
4. **Logout:** apaga o token local. A API não tem endpoint de logout nem lista de revogação: o JWT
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
  descarta tokens vencidos ao ler o storage, não usa `v-html` com conteúdo vindo da API e não
  injeta scripts de terceiros.
- **O que um ambiente de produção acrescentaria:** Content Security Policy restritiva, cookie
  `HttpOnly` com proteção CSRF e refresh token rotativo, com revogação no servidor.
