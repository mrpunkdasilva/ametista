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

---

## 5. Reconstrução Completa — Cardápio Web & Delivery (`src/sections/food/`)

Rascunho de referência levantado a partir de **iFood**, **Anota AI**, **Cardápio Web**, **Goomer** e repositórios open source em React/TypeScript/Tailwind no GitHub (`LivioAlvarenga/aluroni`, `FREDVUNI/ReactFoodOrderApp`, `ahmadabdallahh/food-order-app`, `girishlade111/Eatsy`, `tulioanesio/TablEat`):

- [ ] **StoreHeader completo + Informações da Loja**:
  - Banner de capa, logo, nome, avaliação com contagem, distância, status dinâmico (`Aberto agora` / `Fechado • Abre às ...`), pedido mínimo e modal/dialog de **Informações da Loja** (horários por dia da semana, endereço e formas de pagamento aceitas).
- [ ] **Modalidades e Agendamento de Pedido**:
  - Seletor entre **Entrega** (endereço, bairro/taxa e previsão), **Retirada no balcão** (sem frete) e **Salão / Mesa** (QR Code na mesa com número da mesa).
  - Opção de **Agora** ou **Agendar pedido** (data e faixa de horário, funcionando mesmo quando a loja está fechada).
- [ ] **Navegação Sticky + Destaques ("Mais Pedidos")**:
  - Seção de **Mais Pedidos / Promoções** no topo para reduzir fadiga de escolha.
  - Barra sticky com busca interna no cardápio, filtros dietéticos (`Vegetariano`, `Sem glúten`, `Sem lactose`) e pílulas de categoria com scroll-spy / navegação por teclado.
- [ ] **MenuItemCard escaneável (Comida, Bebida & Adega)**:
  - Layout enxuto padrão cardápio web: título, descrição de até 2 linhas, preço (com preço original riscado) à esquerda e miniatura quadrada alinhada à direita (`loading="lazy"`, `decoding="async"`).
  - Suporte específico para **Adega & Bebidas**: variações de volume (`350 ml`, `600 ml`, `750 ml`, `2 L`), temperatura (`Gelada` / `Natural`), selo `18+`, combos de bebida (*Whisky + Energético + Gelo*) e estado `Esgotado`.
- [ ] **MenuItemModal (Personalização padrão iFood / Anota AI)**:
  - Grupos de complementos com regras `min` / `max`, tag **`Obrigatório`** vs **`Opcional`**, contador dinâmico (`0 de 1`, `2 de 3`) e suporte a quantidade por adicional (ex.: `+2 Bacon`, `+1 Gelo e Limão`).
  - Regras reais de **Pizza Meio a Meio** (2+ sabores sem repetição, cálculo por maior valor ou média proporcional), tamanho, massa e borda recheada.
  - Campo de **Observações** e botão `Adicionar • R$ XX,XX` bloqueado até cumprir todas as obrigatoriedades.
- [ ] **OrderBagPanel (Sacola Fixa + Barra Mobile) + Checkout & Tracking**:
  - Coluna fixa à direita no desktop e barra flutuante no mobile com **barra de progresso de Pedido Mínimo** (*"Faltam R$ X,XX para o pedido mínimo"*), cupons de desconto, lista de itens com adicionais/observações e cálculo transparente (`Subtotal`, `Taxa`, `Desconto`, `Total`).
  - Checkout com dados do cliente (nome + WhatsApp), endereço/mesa/retirada, pagamento (**Pix copia-e-cola**, **Cartão na entrega**, **Dinheiro com "Troco para quanto?"**) e acompanhamento em tempo real com `Timeline` (*Recebido -> Em preparo -> Saiu para entrega -> Entregue*).
- [ ] **Upsell & Cross-sell Inteligente ("Complete seu pedido")**:
  - Carrossel compacto dentro da sacola/checkout sugerindo bebidas geladas, sobremesas, gelo/carvão (para adega) ou molhos extras com adição em 1 clique.
- [ ] **Calculadora de Frete por Bairro / CEP & Gorjeta**:
  - Seleção de bairro ou busca por CEP (`MaskedInput` `cep`) atualizando taxa de entrega e prazo estimado na hora, além de seleção opcional de gorjeta para o entregador (`Sem gorjeta`, `R$ 3`, `R$ 5`, `R$ 10`).
- [ ] **Fidelidade & Cashback**:
  - Cartão de fidelidade visual (ex.: *7 de 10 pedidos para ganhar R$ 25,00*) e opção de aplicar saldo de cashback disponível diretamente no resumo da sacola.
- [ ] **Salão, Comanda & Divisão de Conta (`TableOrderPanel` — padrão Goomer / TablEat)**:
  - Visão de comanda aberta na mesa (QR Code): adicionar novos pedidos à mesma mesa, botões rápidos de **Chamar garçom** e **Pedir a conta**, e calculadora simples de **Dividir conta** por número de pessoas.
- [ ] **Alérgenos, Porções & Happy Hour**:
  - Selos de porção (`Serve 1 pessoa`, `Serve 2–3 pessoas`), alertas claros de alérgenos (`Contém glúten`, `Lactose`, `Amendoim`) e faixa de **Happy Hour / Oferta relâmpago** com horário de validade.
- [ ] **Integração WhatsApp & Visão de Cozinha / KDS (padrão Anota AI / Cardápio Web)**:
  - Gerador de resumo formatado do pedido pronto para enviar via WhatsApp (com `CopyButton` e link direto) e card de comanda para painel de cozinha (`KdsOrderCard` com tempo decorrido e mudança de status).

---

## 6. Hotelaria, Pousadas e Aluguel de Temporada (`src/sections/hospitality/` + `HospitalityDomain`)

Rascunho de referência baseado em motores de reserva (**Airbnb**, **Booking**, **Stays**, **Cloudbeds**, **Artax**) e projetos open source de hotelaria/temporada em React + TypeScript + Tailwind no GitHub:

- [ ] **StaySearchBar & Categorias de Hospedagem**:
  - Busca por destino/praia, **Check-in / Check-out** (`DateRangePicker` com bloqueio de datas ocupadas e estadia mínima sazonal) e seletor granular de **Hóspedes** (`Adultos`, `Crianças`, `Pets`).
  - Barra horizontal de categorias (*Frente mar*, *Pousadas*, *Apartamentos*, *Coberturas*, *Piscina*, *Pet-friendly*, *Café da manhã*, *Garagem*).
- [ ] **AccommodationCard & RoomRateSelector (Pousadas e Prédios na Praia)**:
  - Card escaneável com foto/galeria (`aspect-[4/3]`, `loading="lazy"`), botão favoritar (`aria-pressed`), selos (*Frente mar*, *Superhost*, *Cancelamento grátis*), capacidade (*hóspedes • quartos • banheiros*), comodidades em ícones e diária vs. total.
  - Seletor comparativo de unidades/quartos (*Suíte Vista Mar*, *Apto 201 Frente Praia*) com opções de tarifa (*Só diária*, *Com café da manhã*, *Reembolsável*).
- [ ] **BookingCalculatorCard (Calculadora de Estadia — padrão Airbnb / Booking)**:
  - Cálculo em tempo real de `N noites × tarifa` (alta/baixa temporada e fim de semana), **Taxa de limpeza**, **Caução**, desconto automático para estadias longas (`7+ noites`) e adicionais (*Café da manhã*, *Kit praia*, *Vaga extra*, *Late check-out*).
- [ ] **BookingCheckoutFlow, Web Check-in & Voucher**:
  - Ficha do hóspede titular e acompanhantes (CPF via `MaskedInput`, WhatsApp), horário estimado de chegada e pedidos especiais.
  - Pagamento adaptado ao mercado brasileiro: **Sinal via Pix (30%/50%) + restante no check-in**, **Cartão parcelado** ou **Garantia**.
  - Voucher final com `CopyButton`, instruções de acesso (portaria/fechadura eletrônica) e `Timeline` da estadia (*Reserva confirmada -> Web Check-in -> Check-in -> Check-out*).
- [ ] **HostUnitBoard (Visão do Anfitrião / Gestor do Prédio na Praia)**:
  - Quadro de unidades (`Apto 101`, `102`, `201`) com status de ocupação e limpeza (*Disponível*, *Hospedado*, *Aguardando faxina*, *Manutenção*), lista de check-ins/check-outs do dia e bloqueio de datas / sincronização iCal (Airbnb/Booking).
