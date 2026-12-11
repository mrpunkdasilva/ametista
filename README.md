# Ametista

Design system da Opala. Componentes React próprios, construídos sobre os primitivos headless do [Base UI](https://base-ui.com) (a mesma base usada pelo shadcn), com variantes em `class-variance-authority`, tokens CSS e Tailwind 4.

Princípios:

- **Acessibilidade primeiro** — semântica nativa quando possível, padrões ARIA do Base UI quando necessário, foco visível, `axe-core` nos testes e addon de a11y no Storybook.
- **Responsividade total** — 375px, 768px e 1024px como os três breakpoints de referência; propriedades de layout aceitam `{ mobile, tablet, desktop }`.
- **Flexibilidade com padrão** — tokens trocados por skin, densidade configurável e primitivos de composição, mas com API e estados padronizados.
- **Storybook como contrato** — toda história documenta estados, uso e notas de acessibilidade.

## Uso

```bash
npm install @opala/ametista react react-dom
```

```tsx
import '@opala/ametista/styles.css'
import { Button, Input, ThemeProvider } from '@opala/ametista'

export function App() {
  return (
    <ThemeProvider skin="ametista">
      <Input label="E-mail" type="email" required />
      <Button>Continuar</Button>
    </ThemeProvider>
  )
}
```

O `ThemeProvider` aplica `data-skin`, `data-density`, `dir` e `lang`. Skins disponíveis: `ametista`, `opala` e `high-contrast`. Todos os componentes podem ser usados sem o provider (cai no tema padrão), mas ele é recomendado para consistência.

### Layout responsivo

```tsx
import { Grid, Stack } from '@opala/ametista'

<Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={{ mobile: 2, desktop: 6 }}>
  {/* ... */}
</Grid>

<Stack direction={{ mobile: 'column', desktop: 'row' }} space={4}>
  {/* ... */}
</Stack>
```

`Box`, `Stack`, `Inline`, `Grid`, `ResponsiveLayout` e `Text` são os primitivos inspirados no Mistica. `useBreakpoint()` está disponível para os raros casos em que o comportamento, e não apenas o estilo, precisa mudar por viewport.

## Catálogo

- **Fundação**: tokens, skins, densidade, `Box`, `Stack`, `Inline`, `Grid`, `ResponsiveLayout`, `Text`, `Field`.
- **Formulários**: `Button`, `ButtonLink`, `IconButton`, `ButtonLayout`, `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `Switch`.
- **Sobrepondo e feedback**: `Dialog`, `Drawer`, `Tooltip`, `Popover`, `Alert`, `Snackbar`, `Skeleton`, `Progress`.
- **Dados e navegação**: `Badge`, `Card`, `Tabs`, `Accordion`, `Avatar`, `Pagination`, `Divider`, `Table`.

## Desenvolvimento

```bash
npm install
npm run storybook       # http://localhost:6006
npm test                # Vitest + Testing Library + axe
npm run lint
npm run typecheck
npm run build           # biblioteca ESM/CJS + .d.ts + CSS
npm run build:storybook # documentação estática
```

Na toolbar do Storybook é possível trocar o skin em qualquer história, incluindo alto contraste, e usar os viewports mobile/tablet/desktop.

## Estrutura

```
.storybook/         configuração do Storybook (a11y, docs, skins, viewports)
src/styles/         tokens e estilos globais (Tailwind 4)
src/theme/          ThemeProvider, skins e densidade
src/lib/            cn(), utilitários responsivos e hooks
src/primitives/     componentes de layout e tipografia
src/components/     componentes, stories e testes
src/tests/          setup do Vitest e helper do axe
```

## Acessibilidade

- Controles nativos (`button`, `input`, `label`, `fieldset`, `table`) sempre que possível.
- Headless do Base UI para dialog, drawer, select, tabs, accordion, tooltip e popover.
- `aria-label` obrigatório em ícones sem texto; `aria-describedby` e `aria-invalid` nos campos.
- Foco visível com cor de token e suporte a `prefers-reduced-motion`.
- `eslint-plugin-jsx-a11y` no lint, `axe-core` nos testes e `@storybook/addon-a11y` no Storybook.
