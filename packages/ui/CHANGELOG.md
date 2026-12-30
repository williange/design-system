# @williange/ui

## 0.4.0

### Minor Changes

- `EditableTable`: modo opt-in de edição por linha (`editMode="row"`), com rascunho explícito, adicionar/editar/salvar/cancelar, mensagens de validação, foco do teclado e empilhamento responsivo. O modo imediato anterior permanece compatível.
- `DecimalInput`, `MoneyInput` e `QuantityStepper`: texto decimal canônico com precisão exata, formato pt-BR, validação de valores ambíguos, limites, estados de erro, integração de formulário e controles de incremento/decremento acessíveis. `CurrencyInput` mantém a API anterior de centavos.
- Correção de contraste em hover do botão primário e tipagem de ícone do AppTile; mantém tokens 0.3.0.
- Novos exemplos e testes de galeria em Chromium, Firefox e WebKit.

## 0.3.1

### Patch Changes

- Corrige rótulos longos nos Selects, tabelas responsivas e cartões AppTile, incluindo o estado quando não há ícone. Limita o popover do Select à área visível e mantém os ícones legíveis. Preserva o foco de teclado após fechar o lightbox de fotos e dentro de listas horizontais de navegação.

## 0.3.0

### Minor Changes

- 2293540: O que os sites e a homepage da casa pediram (layout, dados, fotos), dois temas novos e duas correções.

  **Tokens**
  - Temas novos `casal` (site do casal: vinho, creme e dourado, título em Fraunces) e `casa` (homepage do servidor: ardósia, azul e laranja, Space Grotesk + Inter). Todos os valores estão marcados como provisórios.
  - `--ds-type-display-*`: tamanho display (48px) pra aberturas e números grandes; classe `.ui-display`.
  - `--ds-font-serif` em todos os temas (Fraunces); classe `.ui-serif`.
  - `--ds-color-chart-ref`: série de referência (meta, plano, ano anterior), em tom neutro, testada a 3:1 no contraste.
  - `--ds-size-track` (8px, trilho de barras) e `--ds-size-sidebar` (264px, largura do menu lateral).

  **Novos**
  - Layout: `AppShell`, `Sidebar`, `MobileNav` (gaveta), `BottomTabs` (abas de conteúdo fixas embaixo no celular), `Hero` (abertura com foto) e `AppHeader variant="overlay"` (barra do site por cima da foto).
  - Dados: `Gauge` (medidor com faixas e meta), `ResponsiveTable` (tabela densa que vira lista com container query), `LineChart` com várias séries, `dashed` e `reference` (linha tracejada de corte), `ComboChart` (barras + linha).
  - Fotos e casa: `Timeline`, `PhotoGrid` e `MasonryGallery` (com lightbox), `AppTile` (app com estado), `WeatherIcon` + `weatherFromWmo` + `weatherFromHA`.

  **Correções**
  - A tabela escondida dos gráficos (`ChartFrame`) não estica mais a página.
  - `Select` aceita opção com valor vazio (`""`), como "Todas".

### Patch Changes

- Updated dependencies [2293540]
  - @williange/tokens@0.3.0

## 0.2.1

### Patch Changes

- Corrige overflow, sobreposição e cortes dos componentes em telas estreitas; melhora navegação, listas, cartões, progresso e gráficos.

## 0.2.0

### Minor Changes

- 56f12ee: Componentes que faltavam pros apps da ANAC, do IRPF e do Somar.

  **Tokens**
  - `--ds-color-on-gradient`: texto em cima do degradê (no Pista claro o degradê é amarelo, então o texto passa a ser grafite). Testado no contraste com `gradient-start` e `gradient-end`.
  - `--ds-type-title-stretch` e `--ds-type-section-stretch`: largura dos títulos (82% no Pista, Archivo condensado; 100% nos outros).

  **Correções**
  - `Card variant="panel"` e `StatCard variant="panel"` usam `on-gradient` (o texto do Pista claro ficava ilegível).
  - `styles.css` declara `@layer theme, base, ds-ui, components, utilities;` (no Tailwind v4 o reset apagava fundo e espaçamento de botões e campos). Ponha a mesma linha no topo do `globals.css`.
  - Títulos de Card, Dialog, EmptyState, gráficos e o valor do StatCard usam a largura do tema.

  **Novos**
  - Formulários: `CurrencyInput` (aceita 1.234,56, devolve centavos), `Textarea`, `CheckboxGroup`, `RadioGroup` (list e card, com certa/errada), `ToggleGroup` e `FilterChips` (com "Todas"), `Slider`, `FileInput`.
  - Retorno: `Alert`, `ProgressBar` (budget, goal, linha de corte), `StatusList`/`StatusItem`, `KeyValueList`, `Amount`, `Skeleton`, `Avatar`, `AvatarGroup`.
  - Navegação e estrutura: `AppHeader`, `NavBar` (tabs, pills, bottom, `linkAs`), `Disclosure`, `Accordion`/`AccordionItem`, `Steps`, `NumberGrid`, `ColorModeToggle`/`useColorMode`/`colorModeScript`.
  - Padrões: `TransactionList`/`TransactionListItem`, `TicketCard`, `EditableTable`, `ShareBar`, `BarList`, `Countdown`/`useCountdown`, `SpeechPlayer`, `SourceList`, `CodeBlock`.
  - `Button`: variantes `inverse` e `inverse-outline` pra fundo escuro ou com degradê.
  - `BarChart`: `orientation="horizontal"` e `reference` (linha de corte ou orçamento).
  - `@williange/ui/brands/pista`: `PistaLogo`, `PistaMark` e 13 pictogramas.
  - Utilidades: `parseBRL`, `formatCentsInput`, `formatClock`, `daysUntil`.

### Patch Changes

- Updated dependencies [56f12ee]
  - @williange/tokens@0.2.0
