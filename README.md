# Ametista

![](./public/ametista.png)

Opala's React design system. Built on top of headless primitives from [Base UI](https://base-ui.com), styled with `class-variance-authority`, CSS design tokens, and Tailwind CSS v4.

## Why Use Ametista?

- **Ship consistent products faster** — go from low-level semantic primitives to complete layouts, charts, data tables, and ready-to-use domain flows without rebuilding boilerplate.
- **Multi-brand & multi-theme out of the box** — switch between 9 built-in light, dark, and high-contrast skins (`ametista`, `opala`, `esmeralda`, `safira`, `quartzo`, `midnight`, `obsidian`, `ocean-dark`, `high-contrast`) and densities (`comfortable`, `compact`) via CSS tokens without touching component code.
- **Accessible by construction** — WCAG 2.2 Level AA focus states, keyboard navigation, ARIA attributes, and `axe-core` verification are baked into every component rather than bolted on later.
- **No provider lock-in** — wrap your app in `AmetistaProvider` for shared theme, cart, and banking privacy state, or drop individual components directly into an existing React app.
- **Clean semantic DOM** — strict primitive boundaries prevent `<div>` soup and keep markup predictable for screen readers, SEO, and automated testing.
- **Ready for real-world domains** — includes specialized modules for **Banking/Fintech**, **Pharmacy/Healthcare**, **E-commerce**, and **AI/Chat** interfaces alongside core UI controls.

## Key Differentiators

- **Semantic HTML by design**: no `<div>` soup and no polymorphic `as` prop. Every landmark (`Region`, `Article`, `Main`, `Aside`, `Nav`, `LandmarkHeader`, `LandmarkFooter`), list (`List`, `OrderedList`, `ListItem`, `DescriptionList`, `DescriptionTerm`, `DescriptionDetails`), and text element (`Heading`, `Text`, `Span`, `Time`) has its own semantic primitive.
- **Accessibility (WCAG 2.2 Level AA)**: native interactive controls, Base UI headless ARIA behavior, `Field` wiring (`aria-invalid`, `aria-describedby`), `aria-live` status announcements, `prefers-reduced-motion` support, `eslint-plugin-jsx-a11y`, automated `axe-core` tests, and `@storybook/addon-a11y`.
- **Performance & lightweight bundle**: zero runtime CSS-in-JS overhead (pure CSS variables + Tailwind CSS v4), tree-shakeable ESM/CJS builds, lightweight SVG charts with no heavy third-party charting dependency, and layout-shift prevention (`aspect-*`, `loading="lazy"`, `decoding="async"`) on media.
- **Tokenized multi-skin theming**: 9 light, dark, and high-contrast skins switched via `data-skin` plus `comfortable` / `compact` density modes via `data-density`, all sharing the same component APIs.
- **Mobile-first responsiveness**: responsive props (`{ mobile, tablet, desktop }`) backed by static CSS generation (`@source inline`) so spacing and grid layouts adapt without JavaScript resize listeners.

## Core Principles

- **Accessibility first** — semantic HTML landmarks and native controls whenever possible, Base UI ARIA patterns for complex overlays, visible focus rings, automated `axe-core` assertions in tests, and `@storybook/addon-a11y` in Storybook.
- **Responsive by default** — 375px (`mobile`), 768px (`tablet`), and 1024px (`desktop`) reference breakpoints; layout props accept `{ mobile, tablet, desktop }` responsive objects.
- **Semantic composition** — dedicated semantic primitives (`Region`, `Article`, `Main`, `Aside`, `Nav`, `Heading`, `Text`, `Span`, `List`, `OrderedList`, `ListItem`, `DescriptionList`, `Time`) with no polymorphic `as` prop.
- **Storybook as contract** — every primitive, component, section, and domain flow documents states, controls, and accessibility notes in Storybook.

## Architecture

Ametista follows a strict layered composition model so visual tokens, semantic HTML, interactive state, and business rules stay decoupled:

```text
styles/ & theme/   (CSS variables, 9 skins, density)
        │
        ▼
  primitives/      (pure semantic HTML wrappers, no polymorphic `as`)
        │
        ▼
  components/      (reusable UI controls built with Base UI + CVA + hooks)
        │
        ▼
   sections/       (page layouts, navigation, marketing, and multi-step flows)
        │
        ▼
   domains/        (domain types, formatters, and business-specific exports)
```

- **Strict HTML boundary (`primitives/`)**: structural and typographic HTML tags (`section`, `article`, `main`, `aside`, `nav`, `header`, `footer`, `ul`, `ol`, `li`, `dl`, `dt`, `dd`, `h1`–`h6`, `p`, `span`, `time`) live inside `src/primitives/`. Components and sections compose those primitives instead of raw structural tags.
- **Headless interactions (`components/`)**: complex overlays and widgets wrap `@base-ui/react` with `class-variance-authority` variants and `Field` accessibility wiring.
- **Reusable state & cross-cutting context (`hooks/` & `providers/`)**: shared stateful patterns (`useClipboard`, `useControllableState`, `useDisclosure`, `useDismiss`, `useBreakpoint`) live in `src/hooks/`. Optional contexts (`ThemeProvider`, `BankingPrivacyProvider`, `CartProvider`) are composed by `AmetistaProvider` while keeping components functional standalone.
- **Domain isolation (`domains/`)**: domain-specific helpers and formatters (`BankingDomain`, `PharmacyDomain`, `AiDomain`, `ChatDomain`) keep business rules separate from generic UI primitives.

## How to Use

### 1. Install & Import Styles

```bash
npm install @opala/ametista react react-dom
```

Import the stylesheet once at your app entry point and wrap your application with `AmetistaProvider` (or `ThemeProvider` if you only need theming):

```tsx
import '@opala/ametista/styles.css'
import { AmetistaProvider, Button, Input } from '@opala/ametista'

export function App() {
  return (
    <AmetistaProvider skin="ametista" density="comfortable">
      <Input label="Email" type="email" required />
      <Button>Continue</Button>
    </AmetistaProvider>
  )
}
```

### 2. Build Accessible Forms

```tsx
import { CurrencyInput, DatePicker, MaskedInput, Stack } from '@opala/ametista'

export function TransferForm() {
  return (
    <Stack space={4}>
      <MaskedInput label="Tax ID (CPF)" mask="cpf" required />
      <CurrencyInput
        label="Amount"
        onNumericChange={(amount) => console.log(amount)}
      />
      <DatePicker label="Scheduled date" />
    </Stack>
  )
}
```

### 3. Compose Domain Flows with Providers

```tsx
import {
  AmetistaProvider,
  CartDrawer,
  PharmacyCheckoutFlow,
  useCart,
} from '@opala/ametista'

export function PharmacyPage() {
  return (
    <AmetistaProvider
      skin="esmeralda"
      defaultCartItems={[
        { id: '1', name: 'Dipirona 500mg', price: 14.9, quantity: 1 },
      ]}
    >
      <PharmacyCheckoutFlow requiresPrescription />
      <CartDrawer />
    </AmetistaProvider>
  )
}
```

### Available Skins, Brand Presets & Custom Tokens

- **Light skins**: `ametista`, `opala`, `esmeralda`, `safira`, `quartzo`
- **Dark skins**: `midnight`, `obsidian`, `ocean-dark`, `high-contrast`
- **Industry brand presets (`brand` prop)**: `pharmacy`, `grocery`, `burger`, `fashion`, `fintech`, `tech`
- **Custom white-label overrides (`tokens` prop)**: override `primary`, `secondary`, `background`, `surface`, `foreground`, `radiusMd`, `fontSans`, etc. per storefront:

```tsx
<AmetistaProvider
  brand="burger"
  tokens={{ primary: '#c8281c', radiusMd: '0.75rem' }}
>
  {/* Burger storefront UI */}
</AmetistaProvider>
```

- **Densities**: `comfortable` (default) and `compact`

### Responsive Layout

```tsx
import { Box, Grid, Stack } from '@opala/ametista'

<Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={{ mobile: 2, desktop: 6 }}>
  <Box padding={4} background="surface" radius="md" border>
    {/* ... */}
  </Box>
</Grid>

<Stack direction={{ mobile: 'column', desktop: 'row' }} space={4}>
  {/* ... */}
</Stack>
```

`useBreakpoint()` is available for cases where behavior—not just styling—needs to adapt across viewports.

## Catalog

- **Primitives (`src/primitives`)**:
  - Layout & surfaces: `Box`, `Container`, `Grid`, `Inline`, `ResponsiveLayout`, `Spacer`, `Stack`
  - Landmarks: `Region`, `Article`, `Main`, `Aside`, `Nav`, `LandmarkHeader`, `LandmarkFooter`
  - Lists: `List`, `OrderedList`, `ListItem`, `DescriptionList`, `DescriptionTerm`, `DescriptionDetails`
  - Typography & utility: `Heading`, `Text`, `Span`, `Time`, `VisuallyHidden`
- **Forms & Inputs**: `Button`, `ButtonLink`, `IconButton`, `ButtonLayout`, `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, `MaskedInput`, `CurrencyInput`, `Combobox`, `DatePicker`, `DateRangePicker`, `FileUpload`, `OtpInput`, `TagInput`, `Rating`
- **Overlays, Navigation & Feedback**: `Dialog`, `Drawer`, `Popover`, `Tooltip`, `Menu`, `CommandPalette`, `Alert`, `Snackbar`, `Skeleton`, `Progress`, `Pagination`, `Stepper`, `EmptyState`, `CopyButton`, `CartButton`, `NotificationButton`
- **Data & Media**: `Badge`, `Card`, `Avatar`, `Divider`, `Tabs`, `Accordion`, `Table`, `DataTable`, `Chart` (24 chart types), `Timeline`, `StepTracker`, `Carousel`, `StoryCarousel`, `MediaGallery`, `ParallaxCarousel`
- **Sections & Domain Solutions (`src/sections`, `src/domains`)**:
  - Structural & Navigation: `Header`, `SubHeader`, `DashboardHeader`, `Footer`, `Hero`, `Logo`, `LogoCloud`, `PageShell`, `SplitLayout`, `BentoGrid`, `Section`, `SidebarLayout`, `AuthLayout`, `SettingsLayout`, `WizardLayout`, `KanbanBoardLayout`, `ProfileLayout`, `DocsLayout`, `TopNavigation`, `BottomNavigation`, `SidebarNavigation`, `NavigationRail`, `Breadcrumb`, `MegaMenu`, `TableOfContents`, `SkipLinks`, `QuickDock`, `FilterNavigation`, `HamburgerMenu`, `AvatarMenu`
  - Data & Marketing: `StatCard`, `MetricStrip`, `DataToolbar`, `ActivityFeed`, `KeyValueList`, `PricingSection`, `FeatureGrid`, `CTABanner`, `FAQSection`, `ComparisonTable`, `NewsletterBanner`, `StatsSection`, `CookieConsentBanner`
  - AI & Chat: `AiStatus`, `PromptSuggestions`, `Citation`, `DiffViewer`, `ModelSelector`, `ChatThread`, `ChatInput`, `FloatingChatWidget`
  - Banking (`BankingDomain`): `BankCard`, `BankCard3D`, `BalanceCard`, `CreditLimitCard`, `QuickActionsGrid`, `TransactionList`, `PixKeyCard`, `PixTransferFlow`
  - Pharmacy (`PharmacyDomain`): `MedicationCard`, `PrescriptionBadge`, `DosageSchedule`, `PickupVsDeliverySelector`, `OrderSummaryCard`, `PharmacyAlert`, `CartDrawer`, `PharmacyCheckoutFlow`
  - E-commerce: `FacetedFilterSidebar`, `ProductComparator`, `ProductQuickViewModal`
- **Hooks & Providers (`src/hooks`, `src/providers`)**:
  - Hooks: `useBreakpoint`, `useClipboard`, `useControllableState`, `useDisclosure`, `useDismiss`
  - Providers: `AmetistaProvider`, `ThemeProvider`, `BankingPrivacyProvider` (`useBankingPrivacy`), `CartProvider` (`useCart`)

## Development

```bash
npm install
npm run storybook       # http://localhost:6006
npm test                # Vitest + Testing Library + axe-core
npm run lint
npm run typecheck
npm run build           # ESM/CJS library + .d.ts + CSS
npm run build:storybook # static Storybook build
```

Use the Storybook **Skin** toolbar to preview any story across all 9 skins and switch between `Mobile (375px)`, `Tablet (768px)`, and `Desktop (1280px)` viewports.

## Project Structure

```text
.storybook/         Storybook configuration (a11y, docs, skins, viewports)
specs/              Architecture notes and evolution backlog
src/styles/         Design tokens and global Tailwind CSS v4 setup
src/theme/          ThemeProvider, skin definitions, and density
src/primitives/     Semantic layout, landmark, list, and typography primitives
src/components/     Core UI components, stories, and tests
src/sections/       Composite page sections, layouts, and domain flows
src/domains/        Domain helpers, formatters, and domain exports
src/hooks/          Reusable React hooks
src/providers/      Context providers for theme, privacy, and cart state
src/lib/            cn(), responsive spacing utilities, and breakpoint helpers
src/tests/          Vitest setup and axe-core accessibility helpers
```

## Accessibility

- Native controls (`button`, `input`, `label`, `fieldset`, `table`) and semantic landmarks whenever possible.
- Headless Base UI primitives for dialogs, drawers, selects, tabs, accordions, tooltips, and popovers.
- Required `aria-label` on icon-only controls; `aria-describedby` and `aria-invalid` wired through `Field`.
- Tokenized focus rings and full `prefers-reduced-motion` support across animations.
- Automated verification via `eslint-plugin-jsx-a11y`, `axe-core` in Vitest, and `@storybook/addon-a11y` in Storybook.
