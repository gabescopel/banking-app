# Banco Simples

Aplicação web que simula um app bancário com foco em organização, UX e boas práticas (SOLID, KISS, DRY).

## App publicado

**Substitua pelo URL real após publicar o repositório** (ex.: Vercel, Netlify, Cloudflare Pages):

- **Link para acessar:** _https://SEU-DEPLOY.vercel.app_

Passos rápidos (Vercel): conecte o repositório GitHub/GitLab na [Vercel](https://vercel.com), defina o diretório raiz como `banking-app` (se o monorepo estiver na pasta pai) ou publique só esta pasta com `cd banking-app && npx vercel --prod`.

## Como rodar o projeto

Requisitos recomendados: **Node.js 18+** (algumas dependências de desenvolvimento avisam em versões mais antigas).

```bash
cd banking-app
npm install
npm run dev
```

Abra o endereço indicado no terminal (geralmente `http://localhost:5173`).

Outros comandos:

| Comando        | Descrição                |
| -------------- | ------------------------ |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Servir o build localmente |
| `npm test`      | Vitest (testes unitários) |

**Login (mock):** qualquer e-mail válido e qualquer senha não vazia são aceitos.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS + **CVA** (variantes dos componentes)
- **shadcn/ui** (padrão: componentes em `src/components/ui`) + **Radix** (`@radix-ui/react-label`, `@radix-ui/react-slot`)
- React Router
- TanStack React Query
- Zustand (sessão com `persist` no `localStorage`)
- React Hook Form + Zod (`@hookform/resolvers`)
- Axios (com **adapter mock** que simula `/api/*`)
- Vitest + Testing Library

## Decisões técnicas adotadas

- **SOLID:** a camada de domínio expõe tipos puros; o contrato `BankRepository` isola o acesso a dados (DIP). A UI e os hooks dependem dessa abstração via `BankRepositoryProvider`, permitindo trocar o mock por API real sem reescrever telas.
- **KISS:** um único estado mock em memória (`mock-bank-state`) para saldo e extrato; fluxo linear login → painel → transferência.
- **DRY:** formatação de moeda/data centralizada em `format-currency.ts`; mensagens de erro de Axios em `get-error-message.ts`; chaves de cache React Query em `accountQueryKeys`.
- **Axios + mock:** o cliente HTTP real existe (como pedido), mas um adapter customizado intercepta chamadas e devolve JSON — próximo de trocar por `baseURL` de API verdadeira.
- **Sessão:** token e usuário no Zustand com `persist` para simular “manter logado” após recarregar a página.
- **React Query:** leituras de saldo/extrato com cache e invalidação após transferência para manter a UI alinhada ao estado mock.

## Testes

Há pelo menos um fluxo E2E de UI coberto: **login mock → redirecionamento e sessão** (`src/pages/login-page.test.tsx`).

```bash
npm test
```

## Segurança (conceitual — não implementado neste demo)

Este projeto é **somente front-end com dados fictícios**. Em um app bancário real, medidas típicas incluem:

### Proteção contra engenharia reversa

- Não embutir segredos (chaves de API, lógica de autorização sensível) no bundle do cliente; tratar o front como **não confiável**.
- Usar **ofuscação/minificação** e builds de produção reduzem leitura casual, mas não substituem controles no servidor.
- **Certificate pinning** e detecção de ambiente em apps nativos/híbridos, quando aplicável.
- Rate limiting, device binding e monitoração de fraude no **backend**.

### Proteção contra vazamento de dados

- **HTTPS** obrigatório; **HSTS**; cookies de sessão com flags `HttpOnly`, `Secure`, `SameSite`.
- **Token de acesso de curta duração** + refresh rotacionado; armazenamento seguro no cliente (evitar `localStorage` para tokens sensíveis em produção — preferir cookies HttpOnly ou mecanismos do SO).
- **Criptografia em trânsito e em repouso** nos servidores; minimização de dados (coletar só o necessário).
- **LGPD/GDPR:** bases legais, consentimento, DPO, registro de incidentes e notificação a afetados quando houver vazamento.
- Logs e métricas **sem dados sensíveis** (mascarar conta, CPF, valores completos quando não necessários).

## Melhorias futuras

- API REST ou GraphQL real com autenticação OAuth2/OpenID Connect.
- Testes de integração para transferência e extrato; MSW ou servidor de testes para o Axios.
- Temas claro/escuro e acessibilidade auditada (WCAG).
- Internacionalização (i18n) e testes e2e (Playwright).
- CI (GitHub Actions) com `npm run build` e `npm test` em cada push.

## Estrutura (resumo)

```
src/
  components/     # UI (shadcn-style + layout)
  context/        # Injeção de BankRepository
  domain/         # Tipos de domínio
  features/       # Schemas por feature (ex.: transferência)
  hooks/          # React Query + repositório
  infrastructure/ # Axios, adapter mock, estado em memória
  pages/          # Rotas
  services/       # Implementação do repositório
  stores/         # Zustand (auth)
```

---

Licença: uso educacional / demonstração.
