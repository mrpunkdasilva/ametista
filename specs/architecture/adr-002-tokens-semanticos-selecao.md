# ADR-002 — Tokens Semânticos de Superfície Selecionada e Destaque

- **Date**: 2026-12-30
- **Status**: Accepted
- **Deciders**: Architect, Product Owner, Product Design
- **Linked Stories**: US-02 (`mrpunkdasilva/ametista#9`), US-03 (`mrpunkdasilva/ametista#11`)

## Context

Em `src/styles/tokens.css:24-26`, `--am-color-secondary` foi definido originalmente na skin `ametista` como uma cor clara (`#ede9fe`) com texto escuro (`--am-color-secondary-fg: #4c1d95`). Por causa dessa premissa implícita, diversos componentes e seções passaram a aplicar `bg-am-secondary/40` ou `bg-am-secondary/50` para indicar **estado selecionado**, **destaque suave** ou **alerta informativo**, por exemplo:

- `src/sections/pharmacy/pickup-delivery-selector.tsx:66,94` (`bg-am-secondary/40`)
- `src/sections/pharmacy/pharmacy-alert.tsx:37` (`bg-am-secondary/50 text-am-secondary-fg`)
- ~24 outros arquivos em `src/components/` e `src/sections/` (como `Table`, `RadioGroup`, `ListBox`, `ComparisonTable`, `Callout`, `CodeBlock`).

Quando um projeto cliente (como o Biotratos) sobrescreve `--am-color-secondary` com uma cor escura ou saturada da marca, o fundo selecionado fica visualmente pesado e compromete a legibilidade e o contraste WCAG AA.

## Decision

1. **Introduzir tokens semânticos dedicados para superfícies selecionadas/destacadas** em `src/theme/tokens.ts` e `src/styles/tokens.css` (em todas as skins):
   - `--am-color-surface-selected` (`surfaceSelected` em `ThemeTokens`)
   - `--am-color-surface-selected-fg` (`surfaceSelectedFg` em `ThemeTokens`)
   - `--am-color-surface-selected-border` (`surfaceSelectedBorder` em `ThemeTokens`, opcional com fallback para `--am-color-primary`)
2. **Mapeamento Tailwind v4**: expor classes utilitárias semânticas (`bg-am-surface-selected`, `text-am-surface-selected-fg`, `border-am-surface-selected-border`) via `@theme` no CSS do Ametista.
3. **Plano de adoção em duas fases**:
   - **Fase 1 (`v0.1.3` / `US-02`)**: criar os tokens em `tokens.ts` + todas as skins de `tokens.css` (com default seguro derivado de `surfaceMuted` / `primary` em baixa opacidade ou cor explícita por skin) e migrar `PickupVsDeliverySelector` e `PharmacyAlert`.
   - **Fase 2 (`v0.2.0` / `US-03`)**: migrar os ~24 componentes/seções restantes que usam `bg-am-secondary/*` para estado selecionado/destaque.

## Alternatives Considered

| Option                                                       | Pros                                                                                           | Cons                                                                          | Why Rejected                                    |
| :----------------------------------------------------------- | :--------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- | :---------------------------------------------- |
| Tokens semânticos `--am-color-surface-selected*` (escolhida) | Desacopla marca (`secondary`) de estado de UI (`selected`); funciona em temas claros e escuros | Exige atualizar as skins em `tokens.css` e `ThemeTokens`                      | —                                               |
| Usar `bg-am-primary/10` hardcoded nos componentes            | Não cria novos tokens                                                                          | Não permite customização fina por skin nem garante contraste em temas escuros | Falta de controle por tema e risco de contraste |
| Exigir que todo tema mantenha `secondary` claro              | Zero mudança no Ametista                                                                       | Restringe identidade visual de clientes com cor secundária escura             | Quebra aderência de marca                       |

## Consequences

- **Positive**: Temas com `secondary` escuro deixam de quebrar contraste em seletores, alertas, tabelas e radio cards.
- **Trade-offs / Risks**: Entre `v0.1.3` e `v0.2.0`, coexistirão componentes usando `surface-selected` e componentes legados usando `bg-am-secondary/*` até a conclusão da `US-03`.
- **Removal / Review Trigger**: Ao concluir `US-03` na `v0.2.0`, auditar com `rg "bg-am-secondary/" src/` para garantir zero usos residuais indevidos.
