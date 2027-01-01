# Backlog de Evolução — Ametista

Este documento registra as próximas entregas planejadas para o `@opalacorp/ametista`, partindo da base atual composta por primitivos semânticos (`src/primitives/`), componentes (`src/components/`), seções (`src/sections/`), hooks (`src/hooks/`), providers (`src/providers/`), domínios (`src/domains/`) e 9 skins em CSS tokens (`src/styles/tokens.css`).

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

- [x] **StoreHeader completo + Informações da Loja**:
  - Banner de capa, logo, nome, avaliação com contagem, distância, status dinâmico (`Aberto agora` / `Fechado • Abre às ...`), pedido mínimo e modal/dialog de **Informações da Loja** (horários por dia da semana, endereço e formas de pagamento aceitas).
- [x] **Modalidades e Agendamento de Pedido**:
  - Seletor entre **Entrega** (endereço, bairro/taxa e previsão), **Retirada no balcão** (sem frete) e **Salão / Mesa** (QR Code na mesa com número da mesa).
  - Opção de **Agora** ou **Agendar pedido** (data e faixa de horário, funcionando mesmo quando a loja está fechada).
- [x] **Navegação Sticky + Destaques ("Mais Pedidos")**:
  - Seção de **Mais Pedidos / Promoções** no topo para reduzir fadiga de escolha.
  - Barra sticky com busca interna no cardápio, filtros dietéticos (`Vegetariano`, `Sem glúten`, `Sem lactose`) e pílulas de categoria com scroll-spy / navegação por teclado.
- [x] **MenuItemCard escaneável (Comida, Bebida & Adega)**:
  - Layout enxuto padrão cardápio web: título, descrição de até 2 linhas, preço (com preço original riscado) à esquerda e miniatura quadrada alinhada à direita (`loading="lazy"`, `decoding="async"`).
  - Suporte específico para **Adega & Bebidas**: variações de volume (`350 ml`, `600 ml`, `750 ml`, `2 L`), temperatura (`Gelada` / `Natural`), selo `18+`, combos de bebida (_Whisky + Energético + Gelo_) e estado `Esgotado`.
- [x] **MenuItemModal (Personalização padrão iFood / Anota AI)**:
  - Grupos de complementos com regras `min` / `max`, tag **`Obrigatório`** vs **`Opcional`**, contador dinâmico (`0 de 1`, `2 de 3`) e suporte a quantidade por adicional (ex.: `+2 Bacon`, `+1 Gelo e Limão`).
  - Regras reais de **Pizza Meio a Meio** (2+ sabores sem repetição, cálculo por maior valor ou média proporcional), tamanho, massa e borda recheada.
  - Campo de **Observações** e botão `Adicionar • R$ XX,XX` bloqueado até cumprir todas as obrigatoriedades.
- [x] **OrderBagPanel (Sacola Fixa + Barra Mobile) + Checkout & Tracking**:
  - Coluna fixa à direita no desktop e barra flutuante no mobile com **barra de progresso de Pedido Mínimo** (_"Faltam R$ X,XX para o pedido mínimo"_), cupons de desconto, lista de itens com adicionais/observações e cálculo transparente (`Subtotal`, `Taxa`, `Desconto`, `Total`).
  - Checkout com dados do cliente (nome + WhatsApp), endereço/mesa/retirada, pagamento (**Pix copia-e-cola**, **Cartão na entrega**, **Dinheiro com "Troco para quanto?"**) e acompanhamento em tempo real com `Timeline` (_Recebido -> Em preparo -> Saiu para entrega -> Entregue_).
- [x] **Upsell & Cross-sell Inteligente ("Complete seu pedido")**:
  - Carrossel compacto dentro da sacola/checkout sugerindo bebidas geladas, sobremesas, gelo/carvão (para adega) ou molhos extras com adição em 1 clique.
- [x] **Calculadora de Frete por Bairro / CEP & Gorjeta**:
  - Seleção de bairro ou busca por CEP (`MaskedInput` `cep`) atualizando taxa de entrega e prazo estimado na hora, além de seleção opcional de gorjeta para o entregador (`Sem gorjeta`, `R$ 3`, `R$ 5`, `R$ 10`).
- [x] **Fidelidade & Cashback**:
  - Cartão de fidelidade visual (ex.: _7 de 10 pedidos para ganhar R$ 25,00_) e opção de aplicar saldo de cashback disponível diretamente no resumo da sacola.
- [x] **Salão, Comanda & Divisão de Conta (`TableOrderPanel` — padrão Goomer / TablEat)**:
  - Visão de comanda aberta na mesa (QR Code): adicionar novos pedidos à mesma mesa, botões rápidos de **Chamar garçom** e **Pedir a conta**, e calculadora simples de **Dividir conta** por número de pessoas.
- [x] **Alérgenos, Porções & Happy Hour**:
  - Selos de porção (`Serve 1 pessoa`, `Serve 2–3 pessoas`), alertas claros de alérgenos (`Contém glúten`, `Lactose`, `Amendoim`) e faixa de **Happy Hour / Oferta relâmpago** com horário de validade.
- [x] **Integração WhatsApp & Visão de Cozinha / KDS (padrão Anota AI / Cardápio Web)**:
  - Gerador de resumo formatado do pedido pronto para enviar via WhatsApp (com `CopyButton` e link direto) e card de comanda para painel de cozinha (`KdsOrderCard` com tempo decorrido e mudança de status).

---

## 6. Hotelaria, Pousadas e Aluguel de Temporada (`src/sections/hospitality/` + `HospitalityDomain`)

Rascunho de referência baseado em motores de reserva (**Airbnb**, **Booking**, **Stays**, **Cloudbeds**, **Artax**) e projetos open source de hotelaria/temporada no GitHub (`CodeWithAlamin/HotelBytezz`, `javigong/travel-nextjs-typescript-tailwind-mapbox-calendar-date-picker`, `akbarfai-blub/web-hotel`, `laribright/hotel-management`):

- [x] **StaySearchBar & Categorias de Hospedagem**:
  - Busca por destino/praia, **Check-in / Check-out** (`DateRangePicker` com bloqueio de datas ocupadas e estadia mínima sazonal) e seletor granular de **Hóspedes** (`Adultos`, `Crianças`, `Pets`).
  - Barra horizontal de categorias (_Frente mar_, _Pousadas_, _Apartamentos_, _Coberturas_, _Piscina_, _Pet-friendly_, _Café da manhã_, _Garagem_).
- [x] **AccommodationCard & RoomRateSelector (Pousadas e Prédios na Praia)**:
  - Card escaneável com foto/galeria (`aspect-[4/3]`, `loading="lazy"`), botão favoritar (`aria-pressed`), selos (_Frente mar_, _Superhost_, _Cancelamento grátis_), capacidade (_hóspedes • quartos • banheiros_), comodidades em ícones e diária vs. total.
  - Seletor comparativo de unidades/quartos (_Suíte Vista Mar_, _Apto 201 Frente Praia_) com opções de tarifa (_Só diária_, _Com café da manhã_, _Reembolsável_).
- [x] **BookingCalculatorCard (Calculadora de Estadia — padrão Airbnb / Booking)**:
  - Cálculo em tempo real de `N noites × tarifa` (alta/baixa temporada e fim de semana), **Taxa de limpeza**, **Caução**, desconto automático para estadias longas (`7+ noites`) e adicionais (_Café da manhã_, _Kit praia_, _Vaga extra_, _Late check-out_).
- [x] **BookingCheckoutFlow, Web Check-in & Voucher**:
  - Ficha do hóspede titular e acompanhantes (CPF via `MaskedInput`, WhatsApp), horário estimado de chegada e pedidos especiais.
  - Pagamento adaptado ao mercado brasileiro: **Sinal via Pix (30%/50%) + restante no check-in**, **Cartão parcelado** ou **Garantia**.
  - Voucher final com `CopyButton`, instruções de acesso (portaria/fechadura eletrônica) e `Timeline` da estadia (_Reserva confirmada -> Web Check-in -> Check-in -> Check-out_).
- [x] **HostUnitBoard (Visão do Anfitrião / Gestor do Prédio na Praia)**:
  - Quadro de unidades (`Apto 101`, `102`, `201`) com status de ocupação e limpeza (_Disponível_, _Hospedado_, _Aguardando faxina_, _Manutenção_), lista de check-ins/check-outs do dia e bloqueio de datas / sincronização iCal (Airbnb/Booking).
- [x] **MapListingView, Comodidades Categorizadas & Portal do Hóspede**:
  - Visão **Split Mapa + Lista** sincronizada com pins de preço, clustering, destaque bidirecional entre card e pin e opção _"Pesquisar ao mover o mapa"_.
  - Modal categorizado de **Comodidades & Proximidade (POI)** (_Praia_, _Trabalho remoto_, _Cozinha_, _Segurança_ e distâncias até pontos de interesse).
  - **MyBookingsPanel** para o hóspede visualizar reservas ativas/passadas, alterar datas ou número de hóspedes (com cálculo da diferença) e cancelar conforme regra de reembolso.

---

## 7. Beleza, Estética, Salões & Barbearias (`src/sections/beauty/` + `BeautyDomain`)

Rascunho de referência baseado em plataformas líderes de agendamento e gestão de beleza (**Fresha**, **Booksy**, **Trinks**, **Avec**, **Vagaro**, **AppBarber**) e projetos open source no GitHub (`clawnify/OpenSalon`, `quangshuynh/salonflow`, `openshiporg/openfront-salon`, `MacroMaster101/Vero_Salon_Website`, `calcom/cal.com`) para salões de beleza, clínicas de estética avançada, barbearias, esmalterias, spas, clínicas de depilação a laser e estúdios de sobrancelha/cílios:

- [x] **SalonHeader, Multiunidade & Informações do Espaço**:
  - Seletor de unidade/filial para redes e franquias, banner/galeria do espaço (`aspect-[16/9]`), logo, nota média com contagem de avaliações (`Rating`) e status em tempo real (_Aberto agora • Próximo horário hoje às 14h30_).
  - Selos de perfil (_Atendimento feminino/masculino/unissex_, _Estacionamento_, _Acessível_, _Produtos veganos_, _Ambiente climatizado_) e modal de **Informações da Unidade** (endereço, horários por dia, política de tolerância de atraso, cancelamento e formas de pagamento).
- [x] **ServiceCatalog, Variações & ComboBuilder**:
  - Barra sticky de busca, filtro por faixa de preço/duração e categorias (_Cabelo_, _Barba_, _Unhas_, _Estética Facial_, _Estética Corporal_, _Depilação / Laser_, _Sobrancelha & Cílios_, _Spa & Massagem_).
  - **ServiceCard** escaneável com duração (`45 min`, `1h30`), variação por porte/região (ex.: _Cabelo curto / médio / longo_, _Buço / Axila / Corpo inteiro_), preço fixo ou _"A partir de R$ ..."_, selo de **Promoção / Dia de Desconto** (ex.: _Terça da Escova_) e botão **Selecionar**.
  - **Resumo Flutuante / Lateral do Agendamento** com soma automática de duração total e valor ao combinar serviços, além de suporte a **Pacotes & Sessões** (ex.: _5 sessões de drenagem linfática_, _Dia da Noiva / Formanda_) com barra de progresso de sessões utilizadas.
- [x] **ProfessionalSelector, Equipe & Portfólio (_Antes e Depois_)**:
  - Seleção de profissional com avatar, cargo/especialidade (_Visagista_, _Biomédica Esteta_, _Barbeiro Master_), nota, próximo horário livre e opção **"Sem preferência (primeiro disponível)"**.
  - Suporte a **atendimento simultâneo ou sequencial** quando o combo envolve áreas distintas (ex.: _Mão + Pé ao mesmo tempo_ vs. _Coloração + Escova em sequência_).
  - Mini portfólio com carrossel de trabalhos e comparador acessível **Antes & Depois** (slider via teclado + descrição alternativa para leitores de tela).
- [x] **AppointmentSlotPicker & Lista de Espera**:
  - Calendário com indicação visual de dias disponíveis (`DatePicker`) e grade de horários por turno (**Manhã**, **Tarde**, **Noite**) calculada automaticamente pela soma das durações e intervalos de preparo/higienização da sala.
  - Indicação de **Horário com desconto (Off-peak)** (ex.: _10% off às 10h de terça_), bloqueio de conflito e botão **"Entrar na lista de espera"** com alerta caso abra desistência.
- [x] **BookingConfirmation, Sinal via Pix & Reagendamento**:
  - Identificação rápida do cliente (nome, WhatsApp via `MaskedInput`, e-mail), observações técnicas (_cabelo com química_, _pele sensível_, _preferência de profissional silencioso_) e aceite obrigatório da **Política de Cancelamento / No-show**.
  - Pagamento flexível: **Pagar no local**, **Sinal de reserva via Pix (copia-e-cola com `CopyButton`)**, **Cartão online** ou **Saldo de pacote/clube**, além de campo de **Cupom / Vale-presente**.
  - Confirmação com exportação `.ics` (calendário), resumo pronto para WhatsApp, `Timeline` de status (_Agendado -> Confirmado -> Em atendimento -> Concluído_) e ações diretas de **Reagendar** ou **Cancelar dentro do prazo**.
- [x] **Clínica de Estética — Anamnese, Contraindicações & Evolução**:
  - Ficha de **Anamnese Digital** segmentada por procedimento (alergias, gestação/lactação, uso de isotretinoína/ácidos, marca-passo, cirurgias recentes) e upload de exames ou fotos prévias via `FileUpload`.
  - Alertas de **Contraindicação e Cuidados Pré/Pós-procedimento** (ex.: _Evitar exposição solar por 48h_, _Comparecer sem maquiagem_) exibidos antes e depois da sessão.
  - Termo de consentimento com aceite explícito e **Timeline de Evolução / Retorno** (ex.: _Sessão 2/6 concluída • Retorno recomendado em 21 dias_).
- [x] **Vale-Presente (Gift Card), Clube de Assinaturas & Fidelidade**:
  - Emissão e resgate de **Vale-Presente digital** com escolha de valor ou serviço específico (_Day Spa_, _Combo Barba & Cerveja_), dedicatória e código copiável (`CopyButton`).
  - Planos recorrentes (**Clube da Barba Ilimitada**, **Clube da Esmaltação**, **Clube do Laser**) com tabela comparativa de benefícios, controle de créditos mensais e cartão fidelidade (_9 de 10 atendimentos_).
- [x] **Home Care & Cross-sell Pós-Atendimento**:
  - Vitrine de produtos recomendados conforme o serviço escolhido (_shampoo pós-progressiva_, _protetor solar pós-peeling_, _balm para barba_) com opção de **Retirar no dia do atendimento** ou entrega.
- [x] **Avaliações Verificadas & Feedback Pós-Sessão**:
  - Fluxo pós-atendimento com avaliação separada por critérios (_Pontualidade_, _Higiene_, _Resultado_, _Atendimento_), opção de anexar foto do resultado e resposta pública do estúdio.
- [x] **Ficha do Cliente, Agenda do Profissional & Comanda (Visão Interna)**:
  - Grade **multi-coluna por profissional** ou por **Sala / Cabine / Cadeira** com alternância **Dia / Semana / Mês**, blocos de pausa/folga, criação rápida por clique no slot, **override explícito de conflito (_double-booking_)** e status em tempo real (_Confirmado_, _Cliente chegou_, _Em atendimento_, _Finalizado_, _Faltou_).
  - **Routing Forms, Round Robin & Collective Booking** (padrão `calcom/cal.com`): triagem condicional antes da agenda, distribuição equilibrada quando o cliente escolhe _"Sem preferência"_, atendimento simultâneo com dois especialistas (ex.: _Dia da Noiva_) e fuso horário explícito para avaliações online.
  - **Ficha Técnica de Atendimento** (fórmula de coloração utilizada, numeração de lâmina, potência do laser, observações de pele) e fechamento de **Comanda** com **baixa automática de estoque de cabine/revenda** (alerta de estoque baixo), gorjeta e divisão de comissão.
  - Mini painel de métricas operacionais (`MetricStrip` + `Chart`): **Taxa de ocupação**, **No-show (%)**, **Ticket médio** e **Retorno de clientes**.
- [x] **Nichos Específicos (Cílios & Sobrancelhas, Tatuagem/Piercing e Podologia)**:
  - **Estúdio de Cílios & Sobrancelhas (_Lash & Brow Design_)**: seletor de técnica (_Fio a Fio_, _Volume Brasileiro_, _Volume Russo_, _Mega Volume_, _Lash Lifting_, _Brow Lamination_, _Design com Henna_), ficha de **Mapping** (curvatura `J/B/C/CC/D`, espessura, tamanhos por quadrante e estilo _Boneca / Gatinho / Esquilo_), ciclo de **Manutenção (15 ou 21 dias)** com cálculo automático de elegibilidade e guia de retenção (_24h sem molhar_, _evitar demaquilante bifásico_).
  - **Estúdio de Tatuagem & Piercing**: filtro por estilo (_Fine Line_, _Blackwork_, _Old School_, _Realismo_), formulário de **Orçamento Personalizado** com local do corpo, tamanho estimado (`cm`), envio de referências via `FileUpload`, escolha de joia/material (_Titânio grau implante_, _Ouro_) e termo de autorização/maioridade + cuidados de cicatrização.
  - **Podologia & Saúde dos Pés**: triagem de queixas (_unha encravada_, _calosidade_, _pé diabético_, _órtese ungueal_, _laserterapia_), registro podológico por região e lembrete de retorno preventivo mensal.

---

## 8. E-commerce, Lojas Virtuais & Marketplaces (`src/sections/ecommerce/` + `EcommerceDomain`)

Rascunho de referência baseado em plataformas líderes (**Shopify**, **VTEX**, **Nuvemshop**, **Mercado Livre**, **Amazon**, **Tray**) e repositórios open source no GitHub (`medusajs/b2b-starter-medusa`, `mercurjs/mercur`, `spree/storefront`, `saleor/storefront`, `alokai/storefront-ui`, `Shopify/hydrogen`, `vmnog/nextjs-stripe-store`, `joschonarth/mundo-pet`, `alekstar79/favorit-parts-lookup`, `fapi-dev/auto-parts-cross-reference`, `Miloua91/ArtistryNest`) expandindo a base já existente em `src/sections/ecommerce/` (`faceted-filter-sidebar`, `product-comparator`, `product-quick-view-modal`):

- [x] **StorefrontHeader, MegaMenu & Busca Inteligente (`Combobox`)**:
  - Faixa superior de avisos (_Frete grátis acima de R$ 199 • 10% off no Pix_), menu por departamentos com subcategorias, busca com autocomplete exibindo termos recentes, categorias e miniaturas de produtos com preço, além do gatilho da sacola conectado ao `CartProvider`.
- [x] **ProductCard & Vitrine Conectada aos Filtros Facetados**:
  - Card de produto com troca de foto no hover/foco, swatches interativos de cor/variação, selos (_Lançamento_, _Mais vendido_, _25% OFF_, _Frete grátis_), destaque de **preço à vista no Pix** vs. **parcelamento** (`10x sem juros`), favoritar (`aria-pressed`), comparar e compra rápida.
  - Barra superior da vitrine com chips de filtros ativos removíveis, ordenação (_Relevância_, _Menor preço_, _Mais vendidos_, _Melhor avaliados_) e alternância Grade / Lista.
- [x] **ProductDetailPage (PDP), Variações & Guia de Medidas**:
  - Galeria com zoom e miniaturas acessíveis (`MediaGallery`), seletores de variação (**Cor**, **Tamanho**, **Voltagem**, **Kit/Unidade**) com estado `Esgotado` e fluxo **"Avise-me quando chegar"** por e-mail/WhatsApp.
  - Modal de **Guia de Medidas / Dimensões**, indicador de estoque baixo (_"Restam apenas 3 unidades"_) e tabela de especificações técnicas (`KeyValueList`).
- [x] **Calculadora de Frete por CEP & Retirada Omnichannel**:
  - Consulta de frete por CEP (`MaskedInput` `cep`) comparando prazos e valores (**Normal**, **Expresso / Mesmo Dia**, **Retirar na loja em 2h** com mapa/estoque por filial).
  - **Barra de Progresso de Frete Grátis** dentro do `CartDrawer` e resumo lateral (_"Faltam R$ 34,90 para ganhar frete grátis"_).
- [x] **Compre Junto (Bundle Builder) & Desconto Progressivo**:
  - Bloco _"Compre junto"_ / _"Complete o kit"_ com seleção individual por checkbox, recálculo imediato do pacote e regras de **Desconto Progressivo** (_Leve 2 ganhe 10%, Leve 3 ganhe 15%_).
- [x] **Checkout Transparente & Pagamentos Brasileiros**:
  - Fluxo em etapas (`Stepper`): **Identificação** (CPF/CNPJ via `MaskedInput`) -> **Entrega** (preenchimento automático via CEP + agendamento se aplicável) -> **Pagamento** (**Pix copia-e-cola com `CopyButton` e desconto instantâneo**, **Cartão com simulação de parcelas e opção de 2 cartões**, **Boleto**) -> **Confirmação**.
  - Aplicação de **Cupom**, **Cashback**, **Vale-presente** e resumo sticky do pedido.
- [x] **Pós-venda — Meus Pedidos, Rastreamento & Trocas/Devoluções**:
  - Histórico de pedidos com `Timeline` de entrega (_Aprovado -> Nota Fiscal emitida -> Em transporte -> Saiu para entrega -> Entregue_), código de rastreio com `CopyButton` e botão de **Recomprar com 1 clique**.
  - Fluxo de **Troca ou Devolução (7 dias / Garantia)** com escolha de motivo, envio de fotos do produto via `FileUpload`, opção entre **Vale-troca instantâneo** ou **Estorno** e geração de código de postagem.
- [x] **Avaliações Verificadas, Fotos & Perguntas ao Vendedor**:
  - Distribuição de notas por estrela (`Rating`), filtro por avaliações **Com foto**, selo de **Compra Verificada**, votação de utilidade (_Útil (18)_) e bloco de **Perguntas e Respostas** na página do produto.
- [x] **Portal B2B & Atacado Corporativo (padrão `medusajs/b2b-starter-medusa` / `spree/storefront`)**:
  - Gestão de **Conta Corporativa** com hierarquia de compradores, **Limites de Gasto** por usuário, **Aprovação de Carrinho / Pedido** com bloqueio para revisão do gestor e catálogo/tabelas de preço por contrato (_Product Gating_).
  - Fluxo de **Cotação / Orçamento (`RFQ`)** direto do carrinho com contraproposta e **Pedido Rápido em Lote (`Quick Order Matrix`)** por lista de SKUs.
- [x] **Marketplace Multi-Vendedor & Multi-Moeda (padrão `mercurjs/mercur` / `saleor/storefront`)**:
  - **Seletor de Múltiplas Ofertas na PDP** comparando vendedores (preço, frete, prazo e reputação), **Split Cart & Split Checkout** (itens agrupados por lojista no `CartDrawer` com rastreamento independente) e **Vitrine do Vendedor (`Seller Storefront`)**.
  - Seletor de **Região / Moeda / Idioma** adaptando preços, impostos e métodos de pagamento, além de **Portal do Assinante** (pausar, pular entrega, trocar itens ou periodicidade).
- [x] **Nichos Específicos de E-commerce**:
  - **Moda & Calçados**: grade numérica (`34` a `44`), indicador de modelagem (_Forma normal / Pequena / Oversized_), vitrine _Compre o Look_ e troca simplificada de tamanho.
  - **Eletrônicos & Informática**: comparativo técnico lado a lado (`product-comparator`), seleção de **Voltagem (`110V` / `220V` / `Bivolt`)**, garantia estendida e cross-sell de acessórios compatíveis.
  - **Supermercado & Atacarejo**: venda por unidade ou peso (`un` / `kg`), tabela de **Preço de Atacado** por faixa de quantidade (_A partir de 6 un_), lista recorrente (_Recomprar lista mensal_) e janela de entrega agendada.
  - **Cosméticos & Perfumaria**: filtros por tipo de pele/cabelo e notas olfativas, seletor de **Brinde / Amostra grátis** na sacola e compra por **Assinatura / Recorrência** (_A cada 30/60 dias com 10% off_).
  - **Pet Shop & Veterinária Online**: **Perfil do Pet salvo** (espécie, raça, porte, peso, idade) para filtragem automática na vitrine, variação por peso da ração (`1 kg` a `15 kg`), assinatura recorrente, receita veterinária via `FileUpload` e integração com agendamento de banho/tosa/vet.
  - **Autopeças & Pneus**: **Seletor de Veículo (Placa ou Marca / Modelo / Ano / Motor)** fixo na vitrine com selo _"Compatível com seu veículo"_, **referências cruzadas / equivalentes** (código OEM vs. Aftermarket compatível), venda de pneus por medida (`205/55 R16`) e agendamento de montagem em oficina parceira.
  - **Casa, Decoração & Materiais de Construção**: navegação por **Ambiente** (_Sala, Quarto, Cozinha, Área Externa_), calculadora de **m² e caixas** (pisos, tintas, papéis de parede com margem automática de perda de 10%), seleção de acabamento/tecido e entrega + montagem.
  - **Ótica & Relojoaria**: **configurador guiado em etapas na PDP** (_Armação -> Uso -> Material/Índice da lente -> Tratamentos -> Receita_), envio de receita oftalmológica (`FileUpload`), preenchimento de grau (`Esférico`, `Cilíndrico`, `Eixo`, `DNP`) e medidas da armação (_aro / ponte / haste_).
  - **Joalheria, Semijoias & Alianças**: seletor de **numeração do aro** (`10` a `33`) com guia de medida de anel, **gravação personalizada** (texto, fonte e pré-visualização) e certificado de garantia.
  - **Floricultura, Presentes & Cestas**: seletor obrigatório de **Data e Turno de Entrega** (_Manhã / Tarde / Comercial_), campo de **Mensagem do Cartão** com pré-visualização, opção de envio anônimo e entrega expressa no mesmo dia.
  - **Livraria, Papelaria & Produtos Digitais**: prévia de leitura (_"Leia um trecho"_), seletor de formato (**Capa Dura / Brochura**, **E-book**, **Audiolivro**), entrega imediata por link/chave após aprovação e personalização de nome em cadernos/agendas.
  - **Bem-estar Íntimo / Sex Shop**: modo de **Navegação Discreta**, selo de **Embalagem 100% discreta** (sem logotipo/descrição na etiqueta), filtro por material (_Silicone grau médico_) e verificação `18+`.

---

## 9. Jurídico, Advocacia & LegalTech (`src/sections/legal/` + `LegalDomain`)

Rascunho de referência baseado em plataformas jurídicas (**Astrea**, **Projuris ADV**, **Jusbrasil**, **DocuSign**) e projetos open source no GitHub (`documenso/documenso`, `deedbox-maintainers/deedbox-app`, `matheusmongarde/rito`, `tpt-solutions/tpt-court`, `Steviewonders99/signcraft`, `wbizmo/covenant`, `lucianoedipo/react-lgpd-consent`):

- [x] **CaseList & ProcessSearchToolbar (Gestão de Processos)**:
  - `DataToolbar` + `Combobox` para busca por número **CNJ** (com máscara via `MaskedInput` `0000000-00.0000.0.00.0000`), nome da parte, CPF/CNPJ ou OAB, com filtros por tribunal (`TJSP`, `TRT-2`, `TRF-3`, `STJ`), área (_Cível_, _Trabalhista_, _Tributário_, _Família_, _Empresarial_), fase e status (_Ativo_, _Suspenso_, _Arquivado_, _Em recurso_).
  - `DataTable` com colunas fixas, seleção em lote, indicador de **prazo fatal próximo**, último andamento sincronizado (DataJud/DJEN), responsável e `Drawer` lateral de visualização rápida.
- [x] **CaseDetailHeader & ProceduralTimeline (Acompanhamento Processual)**:
  - Cabeçalho com número CNJ copiável (`CopyButton`), `KeyValueList` de dados processuais (classe, assunto, vara/comarca, valor da causa, segredo de justiça) e partes/advogados (Polo Ativo vs. Polo Passivo).
  - `Timeline` cronológica de movimentações e publicações em Diário Oficial com filtros (_Intimações_, _Despachos_, _Sentenças_, _Petições_) e vínculo de precedentes com `CitationBadge`.
- [x] **DeadlineCalculator & LegalCalendar (Cálculo de Prazos CPC/CLT & Audiências)**:
  - Calculadora de prazos (`DatePicker` de disponibilização/publicação + regra de **dias úteis CPC** vs. dias corridos, recesso forense e feriados locais) exibindo data de início, prazo fatal e contagem regressiva.
  - Agenda jurídica separando **Prazos Fatais**, **Audiências (Presencial / Telepresencial com link)** e **Perícias/Diligências**, com alertas visuais (`Alert` / `Badge`).
- [x] **LegalIntakeFlow & ConsultationBooking (Triagem Jurídica & Agendamento)**:
  - Fluxo em etapas (`Stepper`) para captação do cliente: área do problema, relato, verificação preliminar de **conflito de interesses**, coleta de dados (`MaskedInput`) e envio de documentos iniciais via `FileUpload` (RG/CNH, contratos, notificações).
  - Agendamento de consulta (online/presencial) com `DatePicker`, pagamento de consulta via Pix (`CopyButton`) e exportação `.ics`.
- [x] **ClientPortalView (Portal do Cliente Simplificado)**:
  - Visão acessível para clientes acompanharem processos sem jargão excessivo: tradução amigável da fase atual em `Timeline` simplificada (_Petição protocolada -> Aguardando manifestação -> Audiência marcada -> Sentença_), caixa de pendências com `FileUpload` e resumo financeiro.
- [x] **ContractLifecyclePanel & ClauseDiffViewer (Contratos, Minutas & Assinatura Eletrônica)**:
  - Ciclo de vida contratual em `Stepper` (`Rascunho -> Em revisão -> Aguardando assinaturas -> Assinado -> Vigente / Encerrado`).
  - Comparador de versões e redlines de cláusulas reutilizando **`DiffViewer`** (`src/sections/ai/`), lista de signatários (ordem, papel, status), trilha de auditoria (`ActivityFeed` com IP, data/hora e hash SHA-256 via `CopyButton`) e assinatura confirmada por **`OtpInput`**.
- [x] **FeeAndTimeBillingPanel (Honorários, Timesheet & Prestação de Contas)**:
  - Apontamento de horas faturáveis por processo/cliente, contratos de honorários (_Fixo_, _Êxito / Ad exitum_, _Recorrente / Partido_, _Por hora_), parcelas em `DataTable` e prestação de contas de alvarás/custas com `MetricStrip` + `Chart`.
- [x] **LgpdPrivacyCenter (Conformidade LGPD & Direitos do Titular)**:
  - Banner e modal de preferências por finalidade (`Necessários`, `Analíticos`, `Comunicações jurídicas`), fluxo de **Requisição do Titular (DSAR)** (`ConfirmDialog` + `Stepper` para exportação, retificação ou eliminação de dados) e registro de consentimento em `ActivityFeed`.
- [x] **JurisprudenceSearch & LegalAiAssistant (Pesquisa de Precedentes & Revisão Assistida)**:
  - Busca de jurisprudência/súmulas com `Combobox`, exibição de ementa com `CitationBadge`, `CopyButton` para citação formatada e revisão de minutas integrada ao `DiffViewer`.

---

## 10. Ensino, LMS, Cursos & Escolas (`src/sections/education/` + `EducationDomain`)

Rascunho de referência baseado em plataformas de ensino e LMS (**Coursera**, **Udemy**, **Alura**, **Hotmart Club**, **Kiwify**, **Google Classroom**) e projetos open source no GitHub (`0xshariq/edulearn-lms`, `shounoop/learning-management-system`, `tmtuan04/lms-project2-20242`, `Awais512/LMS`):

- [x] **CourseCatalog & SyllabusLanding (Vitrine de Cursos & Trilhas)**:
  - Catálogo com busca (`Combobox`), filtros por categoria, nível (_Iniciante / Intermediário / Avançado_), carga horária, idioma e certificado.
  - Página do curso com trilha/ementa expansível (`Accordion` com aulas gratuitas de prévia), perfil do instrutor, avaliações (`Rating`) e **Plano de Estudos / Carreira** (_Trilha Frontend -> Backend -> DevOps_).
- [x] **CoursePlayerLayout (Sala de Aula & Player Acessível)**:
  - Layout focado em estudo: player de vídeo com capítulos, controle de velocidade (`1x` a `2x`), legendas e **transcrição pesquisável**, ao lado da árvore de módulos com barra de progresso e marcação de aula concluída.
  - Abas inferiores de **Materiais complementares** (PDFs, repositórios, slides), **Anotações do aluno** vinculadas ao timestamp da aula e botão **Próxima aula / Modo foco**.
- [x] **QuizEngine & PracticeAssessments (Provas, Simulados & Gabarito)**:
  - Motor de questionários com questões de escolha única, múltipla escolha, verdadeiro/falso e resposta curta, cronômetro opcional, navegação entre questões e barra de progresso (`Stepper`).
  - Tela de resultado com pontuação, nota mínima de corte, **Gabarito comentado** por questão e opção de nova tentativa.
- [x] **AssignmentSubmission & RubricFeedback (Entrega de Tarefas & Projetos)**:
  - Envio de arquivos (`FileUpload`) ou links externos com `Timeline` de status (_Não enviado -> Enviado -> Em correção -> Aprovado / Necessita ajustes_).
  - Painel de correção para tutores com critérios de **Rubrica** (nota por competência) e comentários detalhados.
- [x] **LessonQnA & StudyCommunity (Dúvidas por Aula & Fórum)**:
  - Fórum contextualizado à aula atual com vínculo opcional ao minuto do vídeo, destaque para **Resposta do Instrutor / Solução aceita**, votos de utilidade e filtro por _Sem resposta_.
- [x] **CertificateViewer & PublicValidator (Certificados & Autenticidade)**:
  - Emissão automática ao cumprir carga horária e aprovação mínima, exibição de **Certificado Digital** com carga horária, data e código verificador copiável (`CopyButton`) + tela pública de validação de autenticidade.
- [x] **LiveCohorts & MentoringCalendar (Aulas ao Vivo, Turmas & Chamada)**:
  - Calendário de aulas síncronas e mentorias (`DatePicker`) com fuso horário, contagem regressiva para entrada na sala ao vivo, repositório de gravações e registro de **presença / frequência**.
- [x] **StudentProgressDashboard & Gamification (Painel do Aluno)**:
  - Bloco _"Continuar de onde parou"_, sequência de dias estudados (_streak_), conquistas/badges, horas concluídas na semana (`MetricStrip` + `Chart`) e boletim de notas por disciplina.
- [x] **InstructorStudio & AcademicManagement (Visão do Professor / Escola)**:
  - Construtor de currículo (módulos, aulas, anexos e publicação por agendamento/gotejamento _drip content_), `DataTable` de alunos com filtro por progresso/inadimplência e gráfico de **retenção por aula** (_drop-off analytics_) + receita do instrutor.

---

## 11. Aceleradores Reais — Projetos Locais

Mapeamento direto dos projetos ativos para transformar o `@opalacorp/ametista` na base reutilizável de todos eles (MVPs para comércio e serviços locais com foco em conversão via WhatsApp, SEO e gestão enxuta):

- [x] **Catálogo de Orçamento via WhatsApp + Multiunidade (`QuoteListCatalog` — caso _Depósito Ebenezer_)**:
  - Seletor de **unidade/loja mais próxima** (ex.: _3 lojas_ com endereço, telefone e horário independente) logo no topo.
  - Navegação por categorias de materiais de construção com **calculadora de quantidade** (m², caixas, sacos, metros) e adição à **Lista de Orçamento** (em vez de carrinho com pagamento online).
  - Geração automática da mensagem estruturada com unidade escolhida, itens, quantidades e envio direto pelo **WhatsApp** + botão de cópia (`CopyButton`).
- [x] **Vitrine SEO + Checkout Externo (`ExternalShowcaseTemplate` — caso _Bafini Ofertas_)**:
  - Template enxuto para clientes que já possuem checkout terceiro (ex.: ggCheckout / link de pagamento) e precisam de domínio próprio, SEO local/orgânico, prova social verificável, regras claras de frete e CTA direto para o link externo ou WhatsApp.
- [x] **Catálogo Local sem Login + Painel `/gestao` Enxuto (`LocalStoreAdmin` — caso _Farma Naldo_)**:
  - Fluxo público 100% sem login para o cliente montar a sacola e enviar pelo WhatsApp (a loja confirma estoque, preço e entrega no atendimento).
  - Área administrativa `/gestao` reutilizável para pequenos lojistas: CRUD rápido de produtos (`DataTable` + `Drawer`), alternância de disponibilidade/destaque, fila simples de pedidos recebidos e métricas básicas (`MetricStrip`).
- [x] **Cardápio Web de Pizzaria com WhatsApp (`PizzeriaMenuTemplate` — caso _Pizzaria Vila Trieste_)**:
  - Aplicação direta da Seção 5 focada em pizzaria local: montagem meio a meio, bordas, tamanhos, taxa por bairro e envio do pedido formatado no WhatsApp.
- [x] **CRM Comercial & Curadoria 4P (`OpalaCrmWorkspace` — caso _`app-crm`_)**:
  - Componentes específicos para o funil interno da Opala: badge/seletor de **Matriz 0–6** (`P1 / P2 / P3`), **Veredito** (`GO / NURTURE / NO-GO`), exibição de **Score/Grade** separado da prioridade, bloqueio visual e funcional para **`nao-contatar`** (opt-out LGPD), cartão de dossiê com etiquetas **`[fato]` / `[hipótese]` / `[a confirmar]`** e cadência de abordagem consultiva no WhatsApp.
- [x] **Landing Institucional de Consultoria Local (`AgencyLandingKit` — caso _`landing-opala`_)**:
  - Seções prontas para apresentar portfólio por segmento (_Farmácia_, _Depósito_, _Pizzaria_, _Estética_), comparativo de planos/MVPs, prova local e qualificação rápida antes de abrir conversa no WhatsApp.

---

## 12. Saúde, Clínicas, Odontologia & Psicologia (`src/sections/health/` + `HealthDomain`)

- [x] **DoctorDirectory & InsuranceSelector (Especialidades & Convênios)**:
  - Busca por especialidade, nome do profissional (CRM / CRO / CRP), unidade e filtro de **Convênio / Plano de Saúde** vs. **Particular** com exibição de cobertura ou valor da consulta.
- [x] **ClinicAppointmentFlow (Agendamento & Triagem Pré-Consulta)**:
  - Escolha de modalidade (**Presencial** vs. **Teleconsulta**), seleção de horário (`DatePicker`), ficha de triagem inicial (queixa principal, alergias, medicamentos em uso) e confirmação com lembrete WhatsApp + exportação `.ics`.
- [x] **PatientPortal & DigitalDocuments (Portal do Paciente)**:
  - Histórico de consultas, acesso a **Receituário / Atestado / Solicitação de Exames** para download e envio de resultados prévios via `FileUpload`.
- [x] **TelehealthRoomShell & ClinicalRecord (Teleconsulta & Prontuário / Odontograma)**:
  - Sala de espera digital com teste de áudio/câmera e chat lateral, além de visão clínica interna com **Timeline de Evolução**, **Odontograma** simplificado e registro de retorno.

---

## 13. Imobiliária & Corretores (`src/sections/real-estate/` + `RealEstateDomain`)

- [x] **PropertySearch & MapSplitView (Compra, Aluguel & Lançamentos)**:
  - Filtros avançados por finalidade (_Comprar / Alugar / Lançamento_), faixa de preço + **Condomínio + IPTU**, quartos, vagas, área (`m²`), _Pet-friendly_, _Aceita financiamento_ e visão sincronizada com mapa.
- [x] **PropertyDetailPage (Imóvel, Planta Baixa & Custos Mensais)**:
  - Galeria (`MediaGallery`), separação de **Planta Baixa** / tour virtual, tabela transparente de custo mensal (_Aluguel + Condomínio + IPTU + Seguro incêndio_) e pontos de proximidade (metrô, escolas, mercados).
- [x] **MortgageSimulatorCard (Simulador de Financiamento SAC / Price)**:
  - Cálculo interativo de entrada, prazo em anos, taxa de juros, valor estimado da parcela inicial/final e renda mínima recomendada.
- [x] **VisitScheduler & CreditProposalFlow (Visitas & Envio de Documentos)**:
  - Agendamento de visita presencial ou por vídeo (`DatePicker`) e fluxo guiado (`Stepper`) de proposta de compra/locação com upload de documentos (RG, comprovante de renda via `FileUpload`) e `Timeline` de aprovação.

---

## 14. Oficinas Mecânicas, Funilaria & Estética Automotiva (`src/sections/automotive/` + `AutomotiveDomain`)

- [x] **VehicleCheckInCard & InspectionChecklist (Entrada & Checklist de Avarias)**:
  - Identificação do veículo (placa via `MaskedInput`, modelo, ano, quilometragem e nível de combustível) e checklist visual de entrada com registro de fotos de avarias prévias (`FileUpload`).
- [x] **InteractiveServiceQuote (Orçamento Interativo com Aprovação Item a Item)**:
  - Lista transparente separando **Peças** vs. **Mão de obra** com status _Obrigatório / Recomendado / Preventivo_, permitindo ao cliente marcar/aprovar itens individualmente e enviar a aprovação direto pelo WhatsApp ou assinatura por `OtpInput`.
- [x] **ServiceBayTracker & MaintenanceReminder (Andamento no Box & Revisões)**:
  - `Timeline` para o cliente acompanhar o carro (_Check-in -> Diagnóstico -> Aguardando aprovação -> Em execução -> Teste de rodagem -> Pronto para retirada_) e histórico/alerta de próximas revisões por data ou quilometragem.

---

## 15. Fitness, Academias, Pilates & Personal (`src/sections/fitness/` + `FitnessDomain`)

- [x] **ClassScheduleBoard & SpotBooking (Grade de Aulas & Check-in)**:
  - Grade semanal filtrável por modalidade (_Musculação_, _Pilates_, _CrossFit / WOD_, _Spinning_, _Lutas_), professor e unidade, com contador de vagas restantes, reserva em 1 clique e fila de espera.
- [x] **WorkoutPlanSheet & RestTimer (Ficha de Treino Interativa)**:
  - Treinos divididos (`Treino A / B / C`) com séries, repetições, carga registrada, vídeo/orientação de execução, marcação de série concluída e **timer de descanso** integrado.
- [x] **BodyAssessment & MembershipPortal (Avaliação Física & Planos)**:
  - Evolução corporal (`Chart` de peso, percentual de gordura, massa magra e medidas), comparativo de avaliações (`KeyValueList`) e gestão de plano/matrícula (_Anual_, _Recorrente_, _Wellhub / TotalPass_).

---

## 16. Eventos, Ingressos, Buffets & Casas de Festa (`src/sections/events/` + `EventsDomain`)

- [x] **EventLanding & TicketTierSelector (Ingressos por Lote & Setor)**:
  - Página de evento com contagem regressiva, line-up/palestrantes, seleção de setor/lote (_Pista_, _VIP_, _Meia-entrada_, _Combo_), mapa simplificado e checkout rápido com geração de **Voucher QR Code** copiável (`CopyButton`).
- [x] **CheckInValidator & AttendeeList (Credenciamento na Portaria)**:
  - Busca rápida de participante (`DataTable` / código do ingresso), validação de entrada e métricas em tempo real (`MetricStrip` de credenciados vs. ausentes).
- [x] **BanquetQuoteSimulator (Orçamento de Buffet & Espaço de Festas)**:
  - Simulador para casamentos, formaturas e eventos corporativos: escolha de data (`DatePicker`), número de convidados, tipo de cardápio/open bar, adicionais (_DJ_, _Decoração_, _Fotografia_) e envio do orçamento formatado no WhatsApp.

---

## 17. Contabilidade, BPO Financeiro & Despachante (`src/sections/accounting/` + `AccountingDomain`)

- [x] **TaxObligationsCalendar & GuiaCard (Calendário Fiscal & Guias)**:
  - Painel mensal de obrigações (_DAS_, _DARF_, _FGTS_, _INSS_, _IPTU/Licenciamento_) com status (_A vencer_, _Pago_, _Atrasado_), linha digitável / Pix copiável (`CopyButton`) e download do PDF da guia.
- [x] **MonthlyDocumentDropzone (Portal de Envio Mensal do Cliente)**:
  - Checklist guiado por competência (_Extratos bancários_, _Notas fiscais_, _Folha de ponto_) com envio em lote via `FileUpload` e `Timeline` de fechamento contábil.
- [x] **CompanyOpeningTracker & FinancialSnapshot (Abertura/Regularização & DRE)**:
  - Acompanhamento em `Stepper` de abertura de CNPJ, alvarás ou transferência veicular (despachante), além de visão executiva simples de **Receitas x Despesas x Impostos** (`MetricStrip` + `Chart`).

---

## 18. Assistência Técnica & Serviços em Campo (`src/sections/field-service/` + `FieldServiceDomain`)

- [x] **TicketIntakeForm & SymptomSelector (Abertura de Chamado / OS)**:
  - Seleção de equipamento/serviço (_Celular_, _Notebook_, _Refrigeração_, _Energia Solar_, _Redes_), descrição do defeito, número de série, envio de foto/vídeo do problema (`FileUpload`) e escolha entre **Levar na loja** ou **Visita técnica** (`DatePicker` + janela de horário).
- [x] **RepairBenchTimeline & QuoteApproval (Bancada, Orçamento & Garantia)**:
  - Rastreamento público por número da OS + CPF (`MaskedInput`), aprovação de orçamento de peças/serviço e emissão de **Termo de Garantia** digital após conclusão.
- [x] **TechnicianDispatchBoard (Agenda de Técnicos em Campo)**:
  - Quadro diário de visitas por técnico e bairro com status (_Agendado -> Em deslocamento -> No local -> Concluído_) e checklist de encerramento com foto e assinatura do cliente.

---

## 19. Sistema de Ícones Próprios (`src/components/icon/`)

- [x] **Wrapper `<Icon />` & Fábrica `createAmetistaIcon`**: componente acessível com `size` (`xs`–`xl`), `tone` por tokens das skins e `aria-hidden="true"` vs. `role="img"` + `aria-label`.
- [x] **150 Ícones Próprios em Pastas Individuais (`src/components/icon/icons/<nome>/<nome>.icon.tsx`)**: divididos em 7 categorias (`Core UI`, `Core Controls`, `Commerce & Payments`, `Media & Files`, `Communication & Time`, `Domains`, `Data & Niches`) com galeria pesquisável e exemplos de código no Storybook (`Foundations/Icons`).
- [x] **Migração de `src/components/*`**: substituição completa dos imports de `lucide-react` nos componentes base pelos ícones próprios do Ametista.

---

## 20. CLI Oficial (`@opalacorp/ametista` CLI / `bin/ametista.mjs`)

- [ ] **`ametista init` (Setup Automático no Projeto Consumidor)**:
  - Detecta o framework (`Next.js`, `Vite`, `Astro`), injeta o import de `@opalacorp/ametista/styles.css`, cria `ametista.config.json` e gera o wrapper inicial com `AmetistaProvider` (`skin`, `brand`, `font` e `density` escolhidos).
- [ ] **`ametista add <component|section|domain|icon>` (Scaffold & Copy)**:
  - Permite adicionar templates prontos de página/domínio (ex.: `pharmacy`, `quote-list-catalog`, `pizzeria`, `opala-crm`) ou copiar componentes/ícones específicos para customização local no projeto destino.
- [ ] **`ametista list` (Catálogo no Terminal)**:
  - Lista componentes, seções, domínios, skins, brand presets e os 150 ícones próprios com filtro por categoria.
- [ ] **`ametista tokens export` (Exportação de Design Tokens)**:
  - Gera arquivos de CSS variables, JSON ou formato Figma (`exportTokensAsCss`, `exportTokensAsJson`, `exportFigmaVariablesJson`) direto no repositório consumidor.
- [ ] **`ametista doctor` (Diagnóstico de Integração)**:
  - Verifica versões de `react`, `tailwindcss`, `@base-ui/react`, imports de CSS e configuração do provider para evitar erros comuns de setup.

---

## 21. Expansões Especializadas — Corretores, Receita Federal, Hotelaria PMS, Cinemas & Secretaria Escolar

- [x] **Corretores de Seguros, Consórcios & Planos (`src/sections/insurance/` + `InsuranceDomain`)**:
  - **MultiInsurerQuote**: cotador comparativo entre seguradoras (_Auto_, _Vida_, _Residencial_, _Empresarial_, _Consórcio_, _Plano de Saúde_) com coberturas, franquia e parcelamento.
  - **PolicyAndEndorsementPanel**: gestão de apólices vigentes, renovação, endossos e download de carteirinha/boletos.
  - **ClaimTracker & BrokerCommissionDashboard**: abertura e `Timeline` de sinistro com `FileUpload` (BO/fotos) e painel de comissões/carteira do corretor (`MetricStrip` + `Chart`).
- [x] **Receita Federal & Obrigações Fiscais (`src/sections/tax-authority/` + `TaxAuthorityDomain`)**:
  - **IrpfStatusTracker**: acompanhamento de declaração IRPF/IRPJ (_Transmitida -> Em processamento -> Fila de restituição -> Malha fina -> Processada_), lote de restituição e recibo copiável (`CopyButton`).
  - **DarfCarneLeaoCalculator**: apuração mensal de Carnê-Leão / Ganho de Capital / exterior com cálculo de imposto, multa/SELIC e geração de DARF com código de barras/Pix.
  - **MalhaFinaAndCndPanel**: checklist de pendências/divergências de informes, envio de comprovações via `FileUpload` e emissão de Certidão Negativa Federal (CND).
- [x] **Hotelaria PMS — Recepção, Folio & Governança (`src/sections/hospitality/hotel-operations.tsx`)**:
  - **HotelFrontDeskPanel**: check-in/check-out na recepção, mapa de quartos por andar/ala (_Room Rack_) e bloqueio de manutenção.
  - **GuestFolioCard**: extrato detalhado da estadia (diárias + frigobar + restaurante + lavanderia + ISS) com fechamento de conta.
  - **HousekeepingBoard**: quadro de governança com checklist de limpeza, reposição de enxoval e prioridade por próximo check-in.
- [x] **Cinemas & Teatros — Sessões, Mapa de Assentos & Bomboniere (`src/sections/events/cinema-showtimes.tsx`)**:
  - **CinemaShowtimeSelector**: grade de sessões por cinema, sala e formato (`2D`, `3D`, `IMAX`, `VIP`, `Legendado` / `Dublado`).
  - **SeatMapSelector**: mapa interativo e acessível por teclado (fileiras `A–H`, disponível, ocupada, selecionada, **PCD/Cadeirante**, **Acompanhante** e **Poltrona VIP**).
  - **ConcessionComboBuilder**: seleção de combos de bomboniere (pipoca, bebida, balde) integrada ao resumo de ingressos.
- [x] **Educação — Secretaria Escolar, Boletim & Mensalidades (`src/sections/education/school-academic.tsx`)**:
  - **SchoolEnrollmentFlow**: fluxo de matrícula/rematrícula (`Stepper` com dados do aluno/responsável, turno/turma e documentos via `FileUpload`).
  - **AcademicReportCard**: boletim escolar (`DataTable` com N1/N2/Média, faltas e situação _Aprovado / Recuperação_) e grade horária semanal.
  - **TuitionPortalCard**: controle financeiro de mensalidades com bolsa/desconto e boleto/Pix copiável (`CopyButton`).

---

## 22. Blog & Conteúdo Editorial (`src/sections/blog/` + `BlogDomain`)

- [x] **EditorialFeaturedHero & BlogPostGrid (Vitrine de Artigos & Categorias)**:
  - Artigo em destaque com capa, categoria, autor, data e tempo de leitura, seguido de grade filtrável por categoria/tags e busca.
- [x] **BlogArticleLayout (Leitura Editorial, Sumário & Compartilhamento)**:
  - Barra de progresso de leitura, sumário lateral (_Neste artigo_), cartão do autor, botões de compartilhamento (`CopyButton`), newsletter e artigos relacionados.

---

## 23. Agendamentos Gerais & Links de Reserva (`src/sections/scheduling/` + `SchedulingDomain`)

- [x] **BookingEventTypes & PublicBookingScheduler (Estilo Cal.com / Calendly)**:
  - Lista de tipos de atendimento (15 min, 30 min, 60 min — online/presencial), seleção de data (`DatePicker`), fuso horário, grade de horários, perguntas de qualificação e confirmação com exportação `.ics`.
- [x] **AvailabilityRulesEditor & ScheduledEventsPanel (Disponibilidade & Agenda)**:
  - Editor de disponibilidade semanal (dias ativos, faixas de horário, buffer entre reuniões e datas bloqueadas) + painel de agendamentos futuros com reagendamento e cancelamento.

---

## 21. Débitos Técnicos Mapeados

Levantamento completo documentado em [`specs/architecture/technical-debt.md`](../architecture/technical-debt.md):

- [ ] **TD-01 (Alta)**: Introduzir subpath exports por domínio/seção (`./components`, `./icons`, `./sections/*`, `./domains/*`) e reduzir o bundle monolítico (`dist/index.js` 2,5 MB).
- [ ] **TD-02 (Alta)**: Expor `./cn` (ou incluir em `./primitives`) e planejar diretivas `'use client'` granulares para Next.js App Router.
- [ ] **TD-03 (Alta)**: Concluir migração de `lucide-react` nos 107 arquivos restantes (`src/sections/*` e `src/tests/*`) e remover de `dependencies`.
- [ ] **TD-04 (Média)**: Ignorar `graphify-out/` no `.prettierignore` e em `eslint.config.mjs`.
- [ ] **TD-05 (Média)**: Substituir `<div>` cru por primitivos semânticos nas 38 ocorrências de `src/sections/` e auditar `src/components/`.
- [ ] **TD-06 (Média)**: Cobrir com testes os 19 componentes base e `src/sections/chat/` sem `*.test.tsx`, além das 3 stories faltantes.
- [ ] **TD-07 (Média)**: Substituir a geração inline de `dist/primitives.d.ts` no script `build` por emissão nativa via `tsc`/bundler.
- [ ] **TD-08 (Baixa)**: Criar `projects/ametista/AGENTS.md` e remover `build:storybook` redundante do `publish.yml`.
