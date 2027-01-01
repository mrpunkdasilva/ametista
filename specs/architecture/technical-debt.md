# Débitos Técnicos — `@opalacorp/ametista`

- **Data do levantamento**: 2026-12-31
- **Versão analisada**: `0.2.1` (`ba97212`)
- **Escopo**: manifestos, configuração de build/CI, fronteiras Server/Client (RSC), dependências, composição de primitivos, cobertura de testes e governança.

---

## Resumo por Prioridade

| ID | Severidade | Categoria | Débito Técnico | Evidência |
| :--- | :--- | :--- | :--- | :--- |
| **TD-01** | Alta | Bundle & Tree-Shaking | Barrel monolítico sem subpath exports por domínio/seção (`dist/index.js` com 2,5 MB e `dist/index.cjs` com 1,7 MB) | `src/index.ts:1-233`, `package.json:19-30` |
| **TD-02** | Alta | RSC / Next.js | Ausência de diretivas `'use client'` nos módulos interativos e `./cn` não exposto no subpath server-safe | `specs/architecture/adr-001-entrypoints-server-vs-client.md`, `src/primitives/index.ts:1-31` |
| **TD-03** | Alta | Dependências & Migração | Migração de `lucide-react` incompleta: 107 arquivos em `src/` ainda importam `lucide-react`, mantendo-o como dependência de runtime | `package.json:49`, `src/components/icon/icon.tsx:39-51` |
| **TD-04** | Média | Qualidade & CI/CD | `graphify-out/` versionado sem `.prettierignore` e fora do `ignores` do ESLint, gerando warnings em `npm run format:check` | `eslint.config.mjs:8`, `.github/workflows/ci.yml:24` |
| **TD-05** | Média | Contrato de Composição | 166 arquivos em `src/components/` e 38 em `src/sections/` ainda usam `<div>` cru em vez de primitivos semânticos | `specs/backlog/README.md:9` |
| **TD-06** | Média | Cobertura de Testes | 19 de 155 pastas em `src/components/` e 1 de 41 em `src/sections/` (`chat`) sem `*.test.tsx`; 3 componentes sem stories | `src/components/`, `src/sections/chat/` |
| **TD-07** | Média | Build & Types | `dist/primitives.d.ts` gerado via script inline `node -e` em `package.json`, desacoplado do pipeline `tsc`/`vite` | `package.json:58` |
| **TD-08** | Baixa | Governança & DX | `projects/ametista/AGENTS.md` ausente; `publish.yml` roda `build:storybook` sem publicar Storybook; CLI (Seção 20) pendente | `.github/workflows/publish.yml:39`, `specs/backlog/README.md` |

---

## Detalhamento e Plano de Ação

### TD-01 — Empacotamento monolítico e ausência de subpath exports (`Alta`)

- **Contexto**: `package.json:19-30` expõe apenas `.`, `./primitives` e `./styles.css`. O entrypoint raiz `src/index.ts:1-233` reexporta todos os primitivos, 155 pastas de componentes, 41 de seções, domínios e ícones em um único bundle (`dist/index.js` com 2,5 MB, `dist/index.cjs` com 1,7 MB e `dist/ametista.css` com 140 KB). Além disso, `src/index.ts:1` importa `./styles/globals.css`, acoplando side effect de CSS ao bundle JS.
- **Impacto**: Consumidores CommonJS não realizam tree-shaking; mesmo em ESM, bundlers precisam processar o bundle inteiro para extrair um único componente.
- **Ação recomendada**: Configurar entrypoints dedicados em `vite.lib.config.ts` e `package.json` (`./components`, `./icons`, `./sections/<dominio>`, `./domains/<dominio>`) e desacoplar o import de CSS do entrypoint JS quando o consumidor já importa `@opalacorp/ametista/styles.css`.

### TD-02 — Fronteira Server vs. Client no Next.js App Router (`Alta`)

- **Contexto**: Existem `0` diretivas `'use client'` em `src/`. A `ADR-001` mitigou o uso de primitivos criando `./primitives`, mas componentes interativos importados de `.` continuam exigindo wrappers `'use client'` nos projetos consumidores. Além disso, a `ADR-001` previa `cn` acessível para Server Components (via `./primitives` ou `./cn`), o que ainda não existe em `src/primitives/index.ts:1-31` nem em `package.json:19-30`.
- **Impacto**: Fricção recorrente em projetos Next.js App Router e risco de erro `createContext is not a function` caso consumidores importem do entrypoint raiz em Server Components.
- **Ação recomendada**: Expor `./cn` (ou reexportar `cn` em `./primitives`) e avaliar emissão granular de `'use client'` por módulo no build da `v0.3.0`, conforme gatilho de revisão da `ADR-001`.

### TD-03 — Migração incompleta de `lucide-react` (`Alta`)

- **Contexto**: A Seção 19 de `specs/backlog/README.md` registra a migração dos ícones em `src/components/*` (onde resta apenas menção em JSDoc em `src/components/icon/icon.tsx:39-51`). Contudo, **107 arquivos** em `src/` — majoritariamente em `src/sections/` e `src/tests/` — ainda importam `lucide-react`.
- **Impacto**: `lucide-react` (`^1.84.0`) permanece em `dependencies` (`package.json:49`), duplicando o sistema de ícones e aumentando o peso de instalação e inconsistência visual entre componentes base e seções.
- **Ação recomendada**: Migrar os imports restantes de `src/sections/*` e `src/tests/*` para os ícones próprios em `src/components/icon/icons/` e remover `lucide-react` das dependências de runtime.

### TD-04 — Regressão de tooling com `graphify-out/` (`Média`)

- **Contexto**: O diretório `graphify-out/` foi versionado no commit `ba97212`, porém não há arquivo `.prettierignore` e `eslint.config.mjs:8` ignora apenas `['dist', 'storybook-static', 'node_modules', 'coverage']`. Ao rodar `npm run format:check`, o Prettier emite avisos em arquivos JSON/HTML/MD gerados dentro de `graphify-out/`.
- **Impacto**: Ruído e risco de falha na etapa `npm run format:check` do `.github/workflows/ci.yml:24`.
- **Ação recomendada**: Criar `.prettierignore` incluindo `graphify-out` (além de `dist`, `storybook-static`, `coverage`) e adicionar `'graphify-out'` ao `ignores` de `eslint.config.mjs:8`.

### TD-05 — Aderência parcial à composição por primitivos semânticos (`Média`)

- **Contexto**: Embora `specs/backlog/README.md:9` defina composição exclusiva via primitivos semânticos, **166 arquivos** em `src/components/` e **38 arquivos** em `src/sections/` ainda utilizam `<div>` diretamente no JSX.
- **Impacto**: Vazamento de markup estrutural fora da camada `src/primitives/` e menor consistência de layout/acessibilidade.
- **Ação recomendada**: Refatorar prioritariamente as 38 ocorrências em `src/sections/` para `Box`/`Stack`/`Inline`/`Grid` e avaliar caso a caso em `src/components/` onde wrappers DOM de bibliotecas headless (`@base-ui/react`) são estritamente necessários.

### TD-06 — Lacunas de cobertura de testes e stories (`Média`)

- **Contexto**:
  - **19 de 155** pastas em `src/components/` não possuem `*.test.tsx?`: `accordion`, `alert`, `badge`, `button-layout`, `dialog`, `divider`, `drawer`, `field`, `icon-button`, `pagination`, `popover`, `progress`, `radio-group`, `select`, `skeleton`, `snackbar`, `tabs`, `textarea`, `tooltip`.
  - **1 de 41** pastas em `src/sections/` não possui `*.test.tsx?`: `chat`.
  - **3 de 155** pastas em `src/components/` não possuem `*.stories.tsx`: `cep-address-fields`, `form`, `img`.
  - **5** arquivos possuem supressões pontuais de `jsx-a11y`: `comparison-table.tsx:173`, `table.tsx:56`, `resizable-panel.tsx:187`, `audio-player.tsx:241` (`media-has-caption`) e `code-block.tsx:139`.
- **Impacto**: Controles centrais de UI (`dialog`, `drawer`, `select`, `tabs`, `tooltip`, `alert`) ficam sem proteção contra regressões unitárias e de acessibilidade.
- **Ação recomendada**: Priorizar testes unitários e `axe-core` para os 19 componentes base e `src/sections/chat/`, adicionar stories faltantes e revisar suporte explícito a `<track kind="captions">` em `audio-player.tsx`.

### TD-07 — Geração manual de declaração de tipos em `package.json` (`Média`)

- **Contexto**: O script `build` (`package.json:58`) cria `dist/primitives.d.ts` com `node -e "require('fs').writeFileSync('dist/primitives.d.ts', ...)"`.
- **Impacto**: Acoplamento frágil à estrutura atual de saída do `tsconfig.build.json`; qualquer mudança no layout de `dist/` quebra a resolução de tipos sem erro prévio de compilação.
- **Ação recomendada**: Substituir o script inline por geração declarativa integrada ao build (ex.: entrypoint/barrel tipado diretamente pelo `tsc` ou `vite-plugin-dts`).

### TD-08 — Governança, pipeline de publicação e CLI pendente (`Baixa`)

- **Contexto**:
  - Falta `projects/ametista/AGENTS.md` com instruções locais do pacote (scripts, regras de entrada server/client, política de primitivos).
  - `.github/workflows/publish.yml:39` executa `npm run build:storybook` antes de publicar no npm, embora `package.json:16-18` publique apenas `dist/`.
  - A Seção 20 de `specs/backlog/README.md` (`bin/ametista.mjs` — CLI oficial) segue em aberto.
- **Ação recomendada**: Criar `projects/ametista/AGENTS.md`, remover `build:storybook` do `publish.yml` (mantendo-o apenas no `ci.yml`) e planejar a entrega do CLI na próxima milestone.
