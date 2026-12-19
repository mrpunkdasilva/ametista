<div align="center">

<img src="./public/ametista.png" alt="Ametista Design System" width="320" />

# Ametista

**Opala's semantic, multi-brand React design system.**  
Built on headless [Base UI](https://base-ui.com) primitives, styled with `class-variance-authority`, CSS design tokens, and Tailwind CSS v4.

<p align="center">
  <img src="https://img.shields.io/npm/v/@opalacorp/ametista?style=flat-square&color=6d28d9" alt="npm version" /> <img src="https://img.shields.io/badge/React-18_%26_19-149eca?style=flat-square&logo=react&logoColor=white" alt="React 18 and 19" /> <img src="https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript Strict" /> <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /> <img src="https://img.shields.io/badge/Base_UI-Headless-6d28d9?style=flat-square" alt="Base UI Headless" /> <img src="https://img.shields.io/badge/Icons-150_Custom_SVGs-6d28d9?style=flat-square" alt="150 Custom SVG Icons" /> <img src="https://img.shields.io/badge/WCAG-2.2_AA-15803d?style=flat-square" alt="WCAG 2.2 AA" /> <img src="https://img.shields.io/badge/Tests-378_passing-15803d?style=flat-square&logo=vitest&logoColor=white" alt="378 passing tests" />
</p>

[Why Ametista](#why-use-ametista) • [Differentiators](#key-differentiators) • [Architecture](#architecture) • [How to Use](#how-to-use) • [Theming](#theming--multi-brand-support) • [Catalog](#catalog) • [Development](#development)

</div>

---

## Why Use Ametista?

- **Ship consistent products faster** — move from low-level semantic primitives to complete layouts, 24 SVG charts, data tables, and ready-to-use domain flows without rewriting boilerplate.
- **Multi-brand & multi-theme out of the box** — switch across 9 built-in skins, 11 industry brand presets, 6 font presets, and custom token overrides without changing component code.
- **Accessible by construction** — WCAG 2.2 Level AA focus states, keyboard navigation, ARIA wiring, and automated `axe-core` assertions built into every layer.
- **No provider lock-in** — wrap your app in `AmetistaProvider` for shared theme, cart, toast, and banking privacy state, or drop individual components directly into any React app.
- **Clean semantic DOM** — strict primitive boundaries eliminate `<div>` soup and keep markup predictable for screen readers, SEO, and automated testing.
- **Ready for real-world domains** — specialized modules for **Banking/Fintech**, **Pharmacy/Health**, **E-commerce (B2C, B2B & Marketplace)**, **Food & Beverage** (web menus, snack bars, restaurants, pizzerias, acai shops, wine cellars), **Hospitality & PMS**, **Beauty & Aesthetics**, **LegalTech**, **Education & School Academic**, **Accounting & Tax Authority (Receita Federal)**, **Insurance & Brokerage**, **Real Estate**, **Automotive**, **Fitness**, **Events & Cinemas**, **Field Service**, **Blog**, **Scheduling**, **Opala Local Accelerators**, and **AI/Chat** interfaces.
- **150 own SVG icons** — consistent `24x24` tree-shakeable icons (`Icon`, `createAmetistaIcon`, `ametistaIconCatalog`) covering core UI, Brazilian payments (`PixIcon`, `WhatsAppIcon`, `BoletoIcon`), and vertical domains with zero external icon dependency in `src/components/`.

---

## Key Differentiators

| Pillar                  | What Ametista Delivers                                                                                                                                                                                                        |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Semantic HTML**       | 26 dedicated primitives (`Region`, `Article`, `Main`, `Aside`, `Nav`, `Heading`, `Text`, `Span`, `List`, `OrderedList`, `ListItem`, `DescriptionList`, `Time`) with **no polymorphic `as` prop**.                             |
| **Accessibility**       | Native controls, Base UI headless ARIA patterns, `Field` wiring (`aria-invalid`, `aria-describedby`), `aria-live` announcements, `prefers-reduced-motion`, `eslint-plugin-jsx-a11y`, `axe-core`, and `@storybook/addon-a11y`. |
| **Performance**         | Zero runtime CSS-in-JS overhead (pure CSS variables + Tailwind v4), tree-shakeable ESM/CJS builds, zero-dependency SVG charts & 150 own SVG icons, and CLS prevention (`aspect-*`, `loading="lazy"`, `decoding="async"`).     |
| **Multi-Brand Theming** | 9 light/dark/high-contrast skins via `data-skin`, 2 densities via `data-density`, industry `brand` presets, `font` presets, and inline white-label `tokens` overrides.                                                        |
| **Responsiveness**      | Mobile-first `{ mobile, tablet, desktop }` props (`375px`, `768px`, `1024px`) backed by static CSS generation (`@source inline`), with `useBreakpoint()` for behavioral shifts.                                               |

---

## Architecture

Ametista enforces a strict layered composition model so visual tokens, semantic HTML, interactive state, and business rules stay decoupled:

```text
styles/ & theme/   ──▶  CSS custom properties, 9 skins, brand/font presets, density
        │
        ▼
  primitives/      ──▶  26 pure semantic HTML wrappers (zero polymorphic `as`)
        │
        ▼
  components/      ──▶  Reusable UI controls (Base UI + CVA + hooks)
        │
        ▼
   sections/       ──▶  Page layouts, navigation, marketing, and domain flows
        │
        ▼
   domains/        ──▶  Domain types, formatters, and business-specific exports
```

| Layer                            | Responsibility                                                                                                                                                                                 |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/styles/` & `src/theme/`     | CSS variables (`tokens.css`), `ThemeProvider`, `skinTokenRegistry`, and JSON/CSS/Figma token exporters.                                                                                        |
| `src/primitives/`                | Strict HTML boundary (`Box`, `Container`, `Region`, `Article`, `Main`, `Aside`, `Nav`, `Heading`, `Text`, `Span`, `Time`, lists).                                                              |
| `src/components/`                | Accessible form controls, overlays, `Icon` + 150 custom SVGs, data visualization (`Chart`, `DataTable`, `Timeline`), and media carousels.                                                      |
| `src/hooks/`                     | Shared stateful logic (`useClipboard`, `useControllableState`, `useDisclosure`, `useDismiss`, `useBreakpoint`).                                                                                |
| `src/providers/`                 | Optional contexts (`AmetistaProvider`, `ThemeProvider`, `BankingPrivacyProvider`, `CartProvider`, `ToastProvider`).                                                                            |
| `src/sections/` & `src/domains/` | Composite layouts and vertical kits (`Banking`, `Pharmacy`, `Ecommerce`, `Food` & `WineCellar`, `Hospitality`, `Beauty`, `Legal`, `Education`, `Health`, `Accounting`, `Opala`, `Ai`, `Chat`). |

> [!NOTE]
> Structural and typographic HTML tags stay isolated inside `src/primitives/`. Components and sections compose Ametista primitives rather than raw structural markup.

---

## How to Use

### 1. Install & Import Styles

```bash
npm install @opalacorp/ametista react react-dom
```

```tsx
import '@opalacorp/ametista/styles.css'
import { AmetistaProvider, Button, Input } from '@opalacorp/ametista'

export function App() {
  return (
    <AmetistaProvider skin="ametista" density="comfortable">
      <Input label="Email" type="email" required />
      <Button>Continue</Button>
    </AmetistaProvider>
  )
}
```

> [!TIP]
> `AmetistaProvider` composes `ThemeProvider`, `BankingPrivacyProvider`, `CartProvider`, and `ToastProvider`. Every component also works standalone outside the provider using the default theme.

### 2. Build Accessible Forms

```tsx
import { CurrencyInput, DatePicker, MaskedInput, Stack } from '@opalacorp/ametista'

export function TransferForm() {
  return (
    <Stack space={4}>
      <MaskedInput label="Tax ID (CPF)" mask="cpf" required />
      <CurrencyInput label="Amount" onNumericChange={(amount) => console.log(amount)} />
      <DatePicker label="Scheduled date" />
    </Stack>
  )
}
```

### 3. White-Label Storefronts & Domain Flows

```tsx
import { AmetistaProvider, CartDrawer, PharmacyCheckoutFlow } from '@opalacorp/ametista'

export function PharmacyPage() {
  return (
    <AmetistaProvider
      brand="pharmacy"
      font="dm-sans"
      tokens={{ primary: '#047857', radiusMd: '0.75rem' }}
      defaultCartItems={[{ id: '1', name: 'Dipirona 500mg', price: 14.9, quantity: 1 }]}
    >
      <PharmacyCheckoutFlow requiresPrescription />
      <CartDrawer />
    </AmetistaProvider>
  )
}
```

### 4. Responsive Layouts

```tsx
import { Box, Grid, Stack } from '@opalacorp/ametista'

<Grid columns={{ mobile: 1, tablet: 2, desktop: 3 }} space={{ mobile: 2, desktop: 6 }}>
  <Box padding={4} background="surface" radius="md" border>
    {/* Responsive card */}
  </Box>
</Grid>

<Stack direction={{ mobile: 'column', desktop: 'row' }} space={4}>
  {/* Responsive stack */}
</Stack>
```

### 5. Use Custom Ametista Icons

```tsx
import { Icon, PixIcon, SearchIcon, WhatsAppIcon } from '@opalacorp/ametista'

// Decorative icon (automatically sets aria-hidden="true")
<Icon icon={SearchIcon} size="sm" tone="muted" />

// Semantic standalone icon (sets role="img" + aria-label)
<Icon icon={PixIcon} size="lg" tone="primary" label="Pay with Pix" />
<Icon icon={WhatsAppIcon} size="lg" tone="success" label="Contact on WhatsApp" />
```

---

## Theming & Multi-Brand Support

| Category                    | Options                                                                                                                     |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Light Skins**             | `ametista`, `opala`, `esmeralda`, `safira`, `quartzo`                                                                       |
| **Dark & A11y Skins**       | `midnight`, `obsidian`, `ocean-dark`, `high-contrast`                                                                       |
| **Brand Presets (`brand`)** | `pharmacy`, `grocery`, `burger`, `snack-bar`, `restaurant`, `pizzeria`, `acai`, `wine-cellar`, `fashion`, `fintech`, `tech` |
| **Font Presets (`font`)**   | `inter`, `plus-jakarta`, `dm-sans`, `editorial`, `system`, `mono`                                                           |
| **Densities (`density`)**   | `comfortable` (40px controls), `compact` (32px controls)                                                                    |
| **Token Export**            | `exportTokensAsJson()`, `exportTokensAsCss()`, `exportFigmaVariablesJson()`                                                 |

---

## Catalog

<details>
<summary><strong>Primitives (`src/primitives`)</strong> — 26 semantic layout, landmark, list, and typography primitives</summary>

- **Layout & Surfaces**: `Box`, `Container`, `Grid`, `Inline`, `ResponsiveLayout`, `Spacer`, `Stack`
- **Landmarks**: `Region`, `Article`, `Main`, `Aside`, `Nav`, `LandmarkHeader`, `LandmarkFooter`
- **Lists**: `List`, `OrderedList`, `ListItem`, `DescriptionList`, `DescriptionTerm`, `DescriptionDetails`
- **Typography & Utility**: `Heading`, `Text`, `Span`, `Time`, `VisuallyHidden`

</details>

<details>
<summary><strong>Core UI Components & Icons (`src/components`)</strong> — forms, overlays, navigation, 150 custom icons, charts, tables, and carousels</summary>

- **Icons (`150` custom SVGs)**: `Icon`, `createAmetistaIcon`, `ametistaIconCatalog` across 7 categories (`Core UI`, `Core Controls`, `Commerce & Payments`, `Media & Files`, `Communication & Time`, `Domains`, `Data & Niches`) including `PixIcon`, `WhatsAppIcon`, `BoletoIcon`, `PrescriptionIcon`, `LashIcon`, `JusticeScaleIcon`, `ConstructionHelmetIcon`
- **Forms & Inputs**: `Button`, `ButtonLink`, `IconButton`, `ButtonLayout`, `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, `MaskedInput`, `CurrencyInput`, `Combobox`, `DatePicker`, `DateRangePicker`, `FileUpload`, `OtpInput`, `TagInput`, `Rating`
- **Overlays & Feedback**: `Dialog`, `ConfirmDialog`, `Drawer`, `Popover`, `Tooltip`, `Menu`, `CommandPalette`, `Alert`, `Snackbar`, `Skeleton`, `Progress`, `Pagination`, `Stepper`, `EmptyState`, `CopyButton`, `CartButton`, `NotificationButton`
- **Data & Media**: `Badge`, `Card`, `Avatar`, `Divider`, `Tabs`, `Accordion`, `Table`, `DataTable`, `Chart` (24 chart types), `Timeline`, `StepTracker`, `Carousel`, `StoryCarousel`, `MediaGallery`, `ParallaxCarousel`

</details>

<details>
<summary><strong>Sections & Domain Solutions (`src/sections`, `src/domains`)</strong> — layouts, navigation, marketing, and vertical kits</summary>

- **Structural & Navigation**: `Header`, `SubHeader`, `DashboardHeader`, `Footer`, `Hero`, `Logo`, `LogoCloud`, `PageShell`, `SplitLayout`, `BentoGrid`, `Section`, `SidebarLayout`, `AuthLayout`, `SettingsLayout`, `WizardLayout`, `KanbanBoardLayout`, `ProfileLayout`, `DocsLayout`, `TopNavigation`, `BottomNavigation`, `SidebarNavigation`, `NavigationRail`, `Breadcrumb`, `MegaMenu`, `TableOfContents`, `SkipLinks`, `QuickDock`, `FilterNavigation`, `HamburgerMenu`, `AvatarMenu`
- **Data & Marketing**: `StatCard`, `MetricStrip`, `DataToolbar`, `ActivityFeed`, `KeyValueList`, `PricingSection`, `FeatureGrid`, `CTABanner`, `FAQSection`, `ComparisonTable`, `NewsletterBanner`, `StatsSection`, `CookieConsentBanner`
- **AI & Chat**: `AiStatus`, `PromptSuggestions`, `Citation`, `DiffViewer`, `ModelSelector`, `ChatThread`, `ChatInput`, `FloatingChatWidget`
- **Banking (`BankingDomain`)**: `BankCard`, `BankCard3D`, `BalanceCard`, `CreditLimitCard`, `QuickActionsGrid`, `TransactionList`, `PixKeyCard`, `PixTransferFlow`
- **Pharmacy (`PharmacyDomain`)**: `MedicationCard`, `PrescriptionBadge`, `DosageSchedule`, `PickupVsDeliverySelector`, `OrderSummaryCard`, `PharmacyAlert`, `CartDrawer`, `PharmacyCheckoutFlow`
- **E-commerce**: `FacetedFilterSidebar`, `ProductComparator`, `ProductQuickViewModal`, `StorefrontShowcase`, `ProductDetailPanel`, `CheckoutFlow`, `OrderHistoryPanel`, `B2BCorporatePortal`, `MarketplaceAndSubscriptions`, `NicheConfiguratorsPanel`
- **Food & Beverage (`SnackBarDomain`, `RestaurantDomain`, `PizzeriaDomain`, `AcaiDomain`, `WineCellarDomain`)**: `WebMenuCatalog`, `StoreHeader`, `MenuItemModal`, `OrderBagPanel`, `TableOrderPanel`, `KdsOrderCard`, `MenuItemCard`, `ComboModifierCard`, `TableReservationCard`, `PizzaBuilder`, `AcaiBuilder`
- **Vertical & Consulting Kits**: **Hospitality & PMS** (`StaySearchBar`, `AccommodationCard`, `BookingCalculator`, `BookingCheckout`, `HostUnitBoard`, `HotelFrontDeskPanel`, `GuestFolioCard`, `HousekeepingBoard`), **Beauty & Aesthetics** (`SalonHeader`, `ServiceCatalog`, `ProfessionalSelector`, `AppointmentSlotPicker`, `AestheticsClinical`, `SalonAgendaBoard`), **LegalTech** (`CaseList`, `DeadlineCalculator`, `ContractLifecyclePanel`, `LgpdPrivacyCenter`), **Education & School** (`CourseCatalog`, `CoursePlayerLayout`, `QuizEngine`, `CertificateViewer`, `SchoolEnrollmentFlow`, `AcademicReportCard`, `TuitionPortalCard`), **Health** (`DoctorDirectory`, `ClinicAppointmentFlow`, `PatientPortal`), **Accounting & Tax Authority** (`TaxObligationsCalendar`, `MonthlyDocumentDropzone`, `CompanyOpeningTracker`, `IrpfStatusTracker`, `DarfCarneLeaoCalculator`, `MalhaFinaAndCndPanel`), **Insurance & Brokerage** (`MultiInsurerQuote`, `PolicyAndEndorsementPanel`, `ClaimTracker`, `BrokerCommissionDashboard`), **Real Estate** (`PropertySearch`, `PropertyDetailPage`, `MortgageSimulatorCard`, `CreditProposalFlow`), **Automotive** (`VehicleCheckInCard`, `InteractiveServiceQuote`, `ServiceBayTracker`), **Fitness** (`ClassScheduleBoard`, `WorkoutPlanSheet`, `BodyAssessment`, `MembershipPortal`), **Events & Cinemas** (`EventLanding`, `CheckInValidator`, `BanquetQuoteSimulator`, `CinemaShowtimeSelector`, `SeatMapSelector`, `ConcessionComboBuilder`), **Field Service** (`TicketIntakeForm`, `RepairBenchTimeline`, `TechnicianDispatchBoard`), **Blog** (`EditorialFeaturedHero`, `BlogPostGrid`, `BlogArticleLayout`), **Scheduling** (`BookingEventTypes`, `PublicBookingScheduler`, `AvailabilityRulesEditor`, `ScheduledEventsPanel`), and **Opala Accelerators** (`QuoteListCatalog`, `ExternalShowcaseTemplate`, `LocalStoreAdmin`, `OpalaCrmWorkspace`, `AgencyLandingKit`)

</details>

<details>
<summary><strong>Hooks & Providers (`src/hooks`, `src/providers`)</strong> — reusable state and context utilities</summary>

- **Hooks**: `useBreakpoint`, `useClipboard`, `useControllableState`, `useDisclosure`, `useDismiss`, `useToast`, `useTheme`, `useCart`, `useBankingPrivacy`
- **Providers**: `AmetistaProvider`, `ThemeProvider`, `BankingPrivacyProvider`, `CartProvider`, `ToastProvider`

</details>

---

## Development

```bash
npm install
npm run storybook       # Start Storybook at http://localhost:6006
npm test                # Run Vitest + Testing Library + axe-core
npm run lint            # ESLint + jsx-a11y checks
npm run typecheck       # TypeScript strict check (tsc --noEmit)
npm run build           # Build ESM/CJS bundle + .d.ts + CSS
npm run build:storybook # Build static Storybook documentation
```

Use the Storybook **Skin** toolbar to preview any story across all 9 skins and toggle between `Mobile (375px)`, `Tablet (768px)`, and `Desktop (1280px)` viewports.

---

## Project Structure

```text
.storybook/         Storybook configuration (a11y, docs, skins, viewports, webfonts)
specs/              Architecture notes and evolution backlog
src/styles/         Design tokens and global Tailwind CSS v4 setup
src/theme/          ThemeProvider, skins, brand/font presets, and token exporters
src/primitives/     26 semantic layout, landmark, list, and typography primitives
src/components/     Core UI components, stories, and tests
src/sections/       Composite page sections, layouts, and domain flows
src/domains/        Domain helpers, formatters, and domain exports
src/hooks/          Reusable React hooks
src/providers/      Context providers for theme, privacy, cart, and toast state
src/lib/            cn(), responsive spacing utilities, and breakpoint helpers
src/tests/          Vitest setup and axe-core accessibility helpers
```
