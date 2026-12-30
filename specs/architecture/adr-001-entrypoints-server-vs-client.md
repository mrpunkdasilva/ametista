# ADR-001 — Entrypoints Server-Safe vs. Client no `@opalacorp/ametista`

- **Date**: 2026-12-30
- **Status**: Accepted
- **Deciders**: Architect, Product Owner, Frontend Lead
- **Linked Stories**: US-01 (`mrpunkdasilva/ametista#8`)

## Context

Atualmente, `package.json:19-26` expõe apenas dois entrypoints: `.` (`./dist/index.js` / `./dist/index.cjs`) e `./styles.css` (`./dist/ametista.css`). O arquivo raiz `src/index.ts` reexporta indiscriminadamente:

- Primitivos puros sem estado ou contexto (`src/primitives/`: `Box`, `Stack`, `Inline`, `Grid`, `Heading`, `Text`, `Span`, `Region`, `Article`, `List`) e utilitários (`cn`, `spacing`).
- Providers, hooks e componentes interativos que dependem de `React.createContext`, `useState`, `useEffect` ou APIs de navegador (`src/providers/`, `src/hooks/`, `src/components/motion/`, etc.).

No Next.js App Router (React Server Components), importar `Box`, `Heading` ou `Text` a partir de `@opalacorp/ametista` carrega o bundle raiz e falha no `next build` com `createContext is not a function`, obrigando consumidores como o projeto Biotratos a marcar páginas inteiras com `'use client'` ou duplicar primitivos.

## Decision

1. **Criar um subpath dedicado server-safe**: `@opalacorp/ametista/primitives` (apontando para `src/primitives/index.ts` + utilitários puros como `cn` se necessário via `@opalacorp/ametista/cn` ou reexportação segura).
2. **Atualizar `vite.lib.config.ts` e `package.json`**:
   - Configurar build multi-entry em `vite.lib.config.ts:28-38` gerando `dist/index.{js,cjs}` e `dist/primitives.{js,cjs}` (e declarações `.d.ts` correspondentes via `tsconfig.build.json`).
   - Adicionar `"./primitives"` em `package.json` `exports` com `types`, `import` e `require`.
3. **Preservar compatibilidade do entrypoint `.`**: manter todas as exportações atuais em `@opalacorp/ametista` para não quebrar consumidores existentes, adicionando diretiva `'use client'` apenas onde necessário nos módulos client ou documentando o uso de `/primitives` em Server Components.
4. **Garantia em CI**: adicionar teste/verificação de build garantindo que `dist/primitives.js` não contenha chamadas a `createContext`, `useState` ou `useEffect`.

## Alternatives Considered

| Option                                                                  | Pros                                                                        | Cons                                                                                       | Why Rejected                                   |
| :---------------------------------------------------------------------- | :-------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------- | :--------------------------------------------- |
| Subpath `./primitives` + `./server` dedicado (escolhida)                | Zero breaking change no `.`; tree-shaking claro; compatível com Next.js RSC | Exige configuração multi-entry no Vite e `package.json`                                    | —                                              |
| Injetar `'use client'` no bundle inteiro `dist/index.js`                | Simplicidade de configuração                                                | Transforma até `Box`/`Text`/`Heading` em Client Components, inflando hidratação no Next.js | Degrada performance e SSR de páginas estáticas |
| Quebrar `.` para exportar só server-safe e mover client para `./client` | Separação estrita                                                           | Breaking change severo em todos os projetos Opala existentes                               | Incompatível com release patch `v0.1.3`        |

## Consequences

- **Positive**: Server Components em Next.js passam a importar `Box`, `Stack`, `Inline`, `Grid`, `Heading`, `Text`, `Span` e landmarks de `@opalacorp/ametista/primitives` sem `'use client'` e sem erro `createContext is not a function`.
- **Trade-offs / Risks**: Consumidores que importam do entrypoint raiz em Server Components continuarão precisando migrar o import para `@opalacorp/ametista/primitives` (documentar no `README.md` e nas regras da Opala).
- **Removal / Review Trigger**: Revisar na `v0.3.0` caso o pacote adote RSC boundaries automáticos por componente com `'use client'` granular por arquivo no Rollup/Vite.
