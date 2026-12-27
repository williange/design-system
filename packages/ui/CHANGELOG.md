# @williange/ui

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
