# ADR-004 — Estratégia de Lookup Externo e LGPD em `CepAddressFields`

- **Date**: 2026-12-30
- **Status**: Accepted
- **Deciders**: Architect, Product Owner, Cybersec/LGPD
- **Linked Stories**: US-06 (`mrpunkdasilva/ametista#14`)

## Context

O projeto Biotratos precisou construir um bloco de endereço brasileiro combinando `MaskedInput` (`mask="cep"`), busca automática de endereço via ViaCEP e modo compacto editável.

Por princípio arquitetural de um Design System (`@opalacorp/ametista`), componentes de UI não devem acoplar chamadas de rede rígidas a um provedor externo único sem inversão de controle, pois:

- Aplicações clientes podem usar BFF próprio, proxy corporativo, cache ou outro provedor além do ViaCEP.
- Chamadas diretas precisam de timeout, `AbortController` e fallback gracioso para edição manual quando o serviço externo estiver fora do ar.
- Sob LGPD, o componente não deve armazenar nem logar dados pessoais ou endereço em `localStorage`/telemetria.

## Decision

1. **Inversão de controle via prop `onLookupCep`**:
   - `CepAddressFields` aceita `onLookupCep?: (cep: string, signal: AbortSignal) => Promise<CepAddressResult | null>`.
   - Fornecer um adaptador opcional e explícito `createViaCepLookup({ timeoutMs?: number })` (ou helper `lookupViaCep`) separado da camada visual do componente, permitindo que o consumidor injete o ViaCEP ou seu próprio BFF.
2. **Resiliência e UX**:
   - Disparar lookup apenas quando o CEP atingir 8 dígitos válidos, com `AbortController` cancelando requisições anteriores.
   - Em caso de erro, timeout ou `notFound`, exibir feedback acessível (`aria-live="polite"`) e manter todos os campos (`street`, `neighborhood`, `city`, `state`, `number`, `complement`) editáveis manualmente.
3. **Modo compacto e composição**:
   - Suportar `compact?: boolean` (exibindo resumo do endereço preenchido com botão "Alterar" para expandir os campos) e compor exclusivamente com `MaskedInput`, `Input`, `Select`, `Button` e primitivos do Ametista.
4. **Privacidade (LGPD)**:
   - Zero persistência automática em storage do navegador; apenas estado controlado/não-controlado em memória durante a sessão do formulário.

## Alternatives Considered

| Option                                                               | Pros                                                              | Cons                                                                       | Why Rejected                                |
| :------------------------------------------------------------------- | :---------------------------------------------------------------- | :------------------------------------------------------------------------- | :------------------------------------------ |
| `onLookupCep` injetável + helper `lookupViaCep` opcional (escolhida) | Desacoplado, testável sem rede, permite BFF/proxy e respeita LGPD | Consumidor passa `onLookupCep={lookupViaCep}` (1 linha)                    | —                                           |
| `fetch('https://viacep.com.br/...')` hardcoded dentro do componente  | Zero configuração no uso padrão                                   | Impossível trocar provedor/proxy; acopla rede externa no componente visual | Viola desacoplamento e dificulta testes/CSP |

## Consequences

- **Positive**: `CepAddressFields` funciona em qualquer arquitetura (client-side ViaCEP ou BFF autenticado), com testes determinísticos no Vitest sem chamadas reais de rede.
- **Trade-offs / Risks**: Exige documentar no Storybook/README o exemplo de uso com `lookupViaCep` para onboarding rápido.
- **Removal / Review Trigger**: Revisar caso a Opala padronize um endpoint de CEP compartilhado no backend padrão dos projetos.
