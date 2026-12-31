# AGENTS.md — `serve-admin-web`

Regras obrigatórias para qualquer agente trabalhando neste repositório.

## Regras gerais (PO / TL)
1. **GitHub Actions suspenso pelo PO.** Não crie, dispare nem reative nenhum workflow em `.github/`. A prova dos testes é a suíte local (`npm run check`).
2. **Um card por sessão**, só em `serve-admin-web`. Não toque nas pastas dos outros repositórios.
3. **Plano em arquivo:** `c:\dev\serve\plano-<card>.md` (ou `/mnt/c/dev/serve/plano-<card>.md`), completo, com divergências numeradas. Não codifique antes do ok do PO.
4. **Terminou:** PR aberto, `docs/backlog.md` atualizado e resumo em `c:\dev\serve\resumo-<card>.md` com o que foi feito, resultado dos testes, o que ficou de fora e roteiro de QA em passos curtos.
5. **Merge só com `"QA ok, pode mergear"` dito pelo Edu na conversa.**
6. Nunca grave segredo, senha, `temporaryPassword` ou token em arquivo, log, `localStorage` ou URL.

## Regras técnicas do painel
- **Stack:** Nuxt 4 (`ssr: false`, geração estática), `@nuxt/ui`, `npm` com `package-lock.json`.
- **Fontes e UI:** usar fonte servida pelo próprio painel (`@fontsource/inter`), sem links externos para Google Fonts. Manter design minimalista com os tokens `+SERVE` (tema escuro padrão `#030407`/`#0B0E14`, neon `#D4FF24`, azul `#1558C9`).
- **Contrato:** `contract/admin-v1.yaml` é a fonte da verdade (não alterar sem aprovação do Edu). Os tipos vêm de `npm run contract:types` (`app/types/api.d.ts`).
- **Chamadas à API:** somente `useAdminApi` chama a API, normalizando `AdminApiError` (`status`, `code`, `message`, `fieldErrors`, `traceId`). Qualquer `401` fora de `/auth/login` limpa a sessão e redireciona para `/login`.
- **Sessão:** token apenas em memória e `sessionStorage`. Nunca `localStorage`, log ou URL.
- **Dinheiro e Datas:** dinheiro convertido para centavos inteiros (`toCents`/`fromCents`/`formatCents`) sem conta com decimal; datas sempre exibidas no fuso `America/Boa_Vista`.
- **Testes:** Vitest (`npm test`) e Playwright (`npm run e2e`) interceptando a API sem depender do Prism; `npm run check` deve passar verde antes de abrir PR.
