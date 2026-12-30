# ADR-003 — Arquitetura dos Primitivos de Scroll Motion (`ParallaxBox`, `RevealOnScroll`, `ScrollProgressBar`)

- **Date**: 2026-12-30
- **Status**: Accepted
- **Deciders**: Architect, Product Owner, Frontend Lead
- **Linked Stories**: US-04 (`mrpunkdasilva/ametista#12`)

## Context

O módulo `src/components/motion/` já existe no `@opalacorp/ametista` (`animate.tsx`, `stagger.tsx`, `presets.ts`, `interactions.ts`) utilizando `animejs` (`package.json:45`). Durante o Biotratos, foi necessário criar localmente três recursos de movimento baseados em scroll:

- `ParallaxBox`: deslocamento sutil vinculado ao scroll.
- `RevealOnScroll`: entrada de conteúdo ao cruzar o viewport via `IntersectionObserver`.
- `ScrollProgressBar`: barra de progresso de leitura no topo da página.

Todos precisam respeitar `prefers-reduced-motion: reduce`, evitar layout shift (CLS), funcionar com SSR/hidratação do Next.js sem mismatches e seguir as regras de acessibilidade WCAG 2.2 AA.

## Decision

1. **Alocação**: adicionar `ParallaxBox`, `RevealOnScroll` e `ScrollProgressBar` em `src/components/motion/` (exportados pelo entrypoint client `.` e nunca pelo subpath server-safe `./primitives`).
2. **Mecanismo de execução**:
   - `RevealOnScroll`: usar `IntersectionObserver` nativo com `once` (default `true`), `threshold` e `rootMargin` configuráveis; quando `prefers-reduced-motion: reduce` estiver ativo, renderizar imediatamente visível sem transição de posição.
   - `ParallaxBox`: usar `requestAnimationFrame` + `scroll` listener passivo (ou `transform: translate3d`) limitado a deslocamentos suaves, desabilitado automaticamente sob `prefers-reduced-motion: reduce`.
   - `ScrollProgressBar`: barra fixa/sticky com `role="progressbar"`, `aria-valuemin={0}`, `aria-valuemax={100}`, `aria-valuenow` atualizado ou `aria-hidden` quando puramente decorativa (configurável via prop `decorative`, default `true` ou com `label` acessível).
3. **SSR & Hidratação**: estado inicial seguro no SSR (sem depender de `window` no primeiro render) e leitura de `matchMedia('(prefers-reduced-motion: reduce)')` apenas em `useEffect`.

## Alternatives Considered

| Option                                                                       | Pros                                                                          | Cons                                                                              | Why Rejected                         |
| :--------------------------------------------------------------------------- | :---------------------------------------------------------------------------- | :-------------------------------------------------------------------------------- | :----------------------------------- |
| `IntersectionObserver` + rAF passivo em `src/components/motion/` (escolhida) | Zero dependência nova; leve; controle total de SSR e `prefers-reduced-motion` | Exige testes unitários com mock de `IntersectionObserver`                         | —                                    |
| Adicionar `framer-motion` / `motion` como dependência                        | API declarativa rica                                                          | Duplica biblioteca de animação (`animejs` já está no pacote) e aumenta bundle     | Over-engineering e peso de bundle    |
| CSS Scroll-Driven Animations (`animation-timeline: scroll()`) exclusivamente | Zero JS                                                                       | Suporte inconsistente entre navegadores (ex.: Safari/Firefox em versões recentes) | Não atende matriz de compatibilidade |

## Consequences

- **Positive**: Consolida animações de scroll no design system com acessibilidade e zero dependências extras.
- **Trade-offs / Risks**: Projetos em Next.js App Router devem renderizar esses wrappers como Client Components (ou dentro de slots client), nunca importando de `./primitives`.
- **Removal / Review Trigger**: Reavaliar uso de `animation-timeline: scroll()` nativo quando o suporte cross-browser atingir estabilidade completa.
