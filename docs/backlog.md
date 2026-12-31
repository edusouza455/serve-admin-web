# Backlog & Fluxo — `serve-admin-web` (Painel Admin)

Fonte única do andamento do painel administrativo. Atualizado ao fim de cada card.

**Legenda de status:** ⬜ A fazer · 🔵 Em andamento · 🟣 Em QA · ✅ Pronto · ⛔ Bloqueado · 💤 Adiado

---

## Onde estamos (Pré-requisitos de início)

| Item | Onde | Status | Observação |
| --- | --- | --- | --- |
| Repositório `serve-admin-web` privado no GitHub | GitHub | ✅ Confirmado | Confirmado privado pelo PO em 30/12. |
| Contrato da API (`admin-v1.yaml`) | `contract/admin-v1.yaml` | ✅ Salvo | Fonte da verdade da Fase 1 (não alterar sem aprovação do Edu). |
| Endpoints de admin no back-end | `serve-backend-api` (`SRV-096` a `SRV-100`) | ⬜ Em fila | Executados pelo Claude Code após o cancelamento. |

---

## Painel — Fase 1 (ADM-000 a ADM-007)

| Card | Escopo | Status |
| --- | --- | --- |
| **ADM-000** | Base do painel (Nuxt 4 estático, `@nuxt/ui`, tokens `+SERVE`, `contract:types`, `useAdminApi`, `useAdminSession`, Vitest + Playwright) | ✅ Pronto (PR #1) |
| **ADM-001** | Login de admin (contas separadas, sessão 8h, `/login`) | ⬜ A fazer |
| **ADM-002** | Lista de profissões | ⬜ A fazer |
| **ADM-003** | Criar, editar, congelar e apagar profissão | ⬜ A fazer |
| **ADM-004** | Usuários: lista e detalhe | ⬜ A fazer |
| **ADM-005** | Suspender, criar e editar usuário *(criar/editar são os primeiros da ordem de corte)* | ⬜ A fazer |
| **ADM-006** | Histórico (`GET /admin/audit-log`) | ⬜ A fazer |
| **ADM-007** | Publicar (geração estática / deploy do painel) | ⬜ A fazer |

### Ordem de corte se o prazo até 15/01 apertar
1. **Saem primeiro:** criar e editar usuário (`SRV-099` e `SRV-100`, parte de `ADM-005`).
2. **Sai em seguida:** restante de usuários (`ADM-004` e `ADM-005`).
3. **Ficam obrigatoriamente:** `ADM-000`, `ADM-001`, `ADM-002`, `ADM-003`, `ADM-006` e `ADM-007`.

### Pós-Fase 1 (sem número ainda)
- **Depois:** crédito manual na carteira e leitura de conversas (ambos exigindo motivo).
- **Antes de prestadores reais:** envio/análise de documentos (restrito ao Paulo) e liberação de prestador pelo painel (até lá vale `approve-provider.sh`).

---

## Regras Fixas do Painel

- **Framework:** **Nuxt 4** (`ssr: false`, geração estática). Proibido Nuxt 3.
- **Fonte:** `@fontsource/inter` servida pelo próprio painel (sem links externos do Google Fonts).
- **Contrato:** `contract/admin-v1.yaml` é a fonte da verdade; tipos gerados via `npm run contract:types` (`app/types/api.d.ts`).
- **API e Sessão:** somente `useAdminApi` chama a API; token apenas em memória e `sessionStorage` (nunca `localStorage`, log ou URL); `401` fora de `/auth/login` limpa sessão e vai para `/login`.
- **Dinheiro e Datas:** dinheiro em **centavos inteiros** (`toCents`/`fromCents`/`formatCents`), sem conta decimal em JS; datas exibidas em `America/Boa_Vista`.
- **Qualidade:** `npm run check` (`contract:lint`, `contract:types`, `lint`, `typecheck`, `test`, `e2e`, `build`) verde antes de abrir PR. GitHub Actions suspenso pelo PO.

---

## Identidade Visual (+SERVE — referência `serve-mobile-app`)

Extraído de `serve-mobile-app/lib/core/theme/app_colors.dart` e `app_theme.dart`:

- **Fonte:** `Inter` (`@fontsource/inter`)
- **Cor Primária (Neon):** `#D4FF24` (`onPrimary`: `#0B0E14`; no tema claro `primaryContent`: `#4D6B00` para contraste).
- **Cor Secundária (Azul):** `#1558C9` (`onSecondary`: `#F7F8FA` / `#FFFFFF`).
- **Tema Escuro (padrão):** `background` `#030407` · `surface` `#0B0E14` · `surfaceAlt` `#111723` · `border` `#1A202C` · `textPrimary` `#F7F8FA` · `textSecondary` `#A0AEC0` · `textMuted` `#8A96A8`
- **Tema Claro:** `background` `#F7F8FA` · `surface` `#FFFFFF` · `surfaceAlt` `#EDF0F4` · `border` `#E2E8F0` · `textPrimary` `#0B0E14` · `textSecondary` `#4A5568` · `textMuted` `#5A6474`

---

## Cards — Fase 1

### ADM-000 — Base do painel
**Tipo:** chore/feat · **Tamanho:** M
**Objetivo:** estruturar `serve-admin-web` em Nuxt 4 estático (`ssr: false`), `@nuxt/ui`, tokens `+SERVE`, `contract:types`, `useAdminApi`, `useAdminSession`, formatadores em centavos/Boa Vista, tela de exemplo testada com Vitest e Playwright e `npm run check`.
**Status:** ✅ Pronto (PR #1)

### ADM-001 — Login de admin
**Tipo:** feat · **Tamanho:** P
**Objetivo:** autenticar administradores (`POST /auth/login` + `GET /me`) garantindo `user.admin === true`, sessão de 8 horas e página `/login`.
**Depende de:** `ADM-000`
**Status:** ⬜ A fazer

### ADM-002 — Lista de profissões
**Tipo:** feat · **Tamanho:** P
**Objetivo:** listar profissões (`GET /admin/categories` + `GET /admin/macro-categories`) com busca, filtro na tela, faixas de preço e status (`active`/congelada).
**Depende de:** `ADM-001`
**Status:** ⬜ A fazer

### ADM-003 — Criar, editar, congelar e apagar profissão
**Tipo:** feat · **Tamanho:** M
**Objetivo:** criar (`POST /admin/categories`), editar/congelar/ativar (`PATCH /admin/categories/{code}` com `version` / `409 STALE_VERSION`) e apagar (`DELETE /admin/categories/{code}` quando `deletable === true`).
**Depende de:** `ADM-002`
**Status:** ⬜ A fazer

### ADM-004 — Usuários: lista e detalhe
**Tipo:** feat · **Tamanho:** M
**Objetivo:** busca paginada (`GET /admin/users`) com filtros (`q`, `type`, `status`, `providerStatus`) e página de detalhe (`GET /admin/users/{id}`).
**Depende de:** `ADM-001`
**Status:** ⬜ A fazer

### ADM-005 — Suspender, criar e editar usuário
**Tipo:** feat · **Tamanho:** M
**Objetivo:** suspender (`POST /admin/users/{id}/suspend`), reativar (`POST /admin/users/{id}/reactivate`), criar (`POST /admin/users` exibindo `temporaryPassword` uma única vez) e editar (`PATCH /admin/users/{id}` com `version`).
**Depende de:** `ADM-004`, `SRV-099`, `SRV-100`
**Status:** ⬜ A fazer

### ADM-006 — Histórico
**Tipo:** feat · **Tamanho:** P
**Objetivo:** consultar auditoria (`GET /admin/audit-log`) com filtros por `targetType` (`CATEGORY`, `USER`) e `targetId`, exibindo `actorName`, `action`, `reason` e `changes`.
**Depende de:** `ADM-001`
**Status:** ⬜ A fazer

### ADM-007 — Publicar
**Tipo:** chore · **Tamanho:** P
**Objetivo:** validar geração estática (`npm run generate`) e configurar publicação do painel administrativo.
**Depende de:** `ADM-002` a `ADM-006`
**Status:** ⬜ A fazer
