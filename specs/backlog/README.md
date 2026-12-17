# Backlog de Evolução — Ametista

Este documento registra as próximas entregas planejadas para o `@opala/ametista`, partindo da base atual composta por primitivos semânticos (`src/primitives/`), componentes (`src/components/`), seções (`src/sections/`), hooks (`src/hooks/`), providers (`src/providers/`), domínios (`src/domains/`) e 9 skins em CSS tokens (`src/styles/tokens.css`).

Todos os novos itens devem seguir a arquitetura do design system:
- Composição exclusiva via primitivos semânticos (`Region`, `Article`, `Heading`, `Text`, `Span`, `List`, `Box`, `Stack`, `Inline`, `Grid`), sem prop polimórfica `as`.
- Conformidade com WCAG 2.2 Level AA, foco visível e testes automatizados com `vitest` + `axe-core`.
- Stories em inglês no Storybook com `autodocs`.

---

## 1. Formulários Avançados e Entrada de Dados

- [x] **DatePicker / DateRangePicker**: seleção de data única e intervalo de datas com atalhos rápidos ("Últimos 7 dias", "Este mês") e navegação completa por teclado.
- [x] **FileUpload / Dropzone**: área de envio de arquivos (receitas médicas, comprovantes e documentos) com pré-visualização, barra de progresso e validação de tamanho/formato.
- [x] **Combobox / Autocomplete**: campo de seleção com busca assíncrona, suporte a seleção única ou múltipla e navegação por setas.
- [x] **MaskedInput**: entrada com formatação automática para CPF, CNPJ, telefone, CEP e número de cartão.

## 2. Visualização de Dados e Dashboards

- [x] **Chart (Line, Bar, Area, Donut)**: gráficos responsivos integrados aos tokens de cor das 9 skins do Ametista e tooltip acessível.
- [x] **DataTable**: tabela completa com ordenação, paginação integrada, seleção em lote, colunas fixas e estados de carregamento/vazio.
- [x] **Timeline / StepTracker**: linha do tempo para rastreamento de pedidos, aprovação de crédito ou histórico clínico.

## 3. Soluções Completas por Domínio

- [x] **Farmácia (`PharmacyDomain` + `CartProvider`)**: fluxo completo de checkout farmacêutico unindo upload de receita, seletor retirar/entregar, `CartDrawer` lateral e resumo conectado ao `useCart`.
- [x] **Banco / Fintech (`BankingDomain` + `BankingPrivacyProvider`)**: fluxo completo de transferência Pix com seleção de chave, valor, confirmação via `OtpInput` e comprovante com `CopyButton`.
- [x] **E-commerce / Vitrine**: filtros laterais facetados, comparador de produtos e modal de visualização rápida.

## 4. Qualidade, Ferramentas e Ecossistema

- [x] **Testes unitários de `hooks` e `providers`**: cobertura dedicada para `useClipboard`, `useControllableState`, `useDisclosure`, `useDismiss`, `CartProvider` e `BankingPrivacyProvider`.
- [x] **Exportação e documentação de Design Tokens**: exportação de tokens em JSON/CSS para integração externa (Figma) e página interativa de Design Tokens no Storybook.
- [x] **Feedbacks Globais (`ToastProvider` + `ConfirmDialog`)**: fila global de notificações baseada no `Snackbar` via hook `useToast` e diálogo de confirmação reutilizável para ações destrutivas.
