# `@williange/ui`

Componentes React em cima dos primitivos Radix, estilizados **só** pelos tokens semânticos de `@williange/tokens`. Nenhuma cor fixa: o CSS usa 71 variáveis `--ds-*` diferentes e um teste trava qualquer hex, `rgb()` ou nome de cor.

| Grupo | Componentes |
|---|---|
| Base | `Button` (primary, secondary, ghost, danger, inverse, inverse-outline; sm/md/lg; `loading`, `asChild`), `Field` (rótulo + dica + erro), `Input` (prefixo/sufixo), `Select`, `Checkbox` (com indeterminado), `Switch`, `Badge` (neutral, success, warning, danger, info, brand) |
| Formulários | `DecimalInput`, `MoneyInput`, `QuantityStepper` (decimais exatos), `CurrencyInput` (reais → centavos, aceita 1.234,56), `Textarea` (contador, cresce), `CheckboxGroup` e `RadioGroup` (list ou card com certa/errada), `ToggleGroup` (segmented ou chips, único ou múltiplo, opção "Todas"), `FilterChips`, `Slider`, `FileInput` (arrastar, limite de tamanho) |
| Retorno e estado | `Alert` (inline, banner, fixo), `ProgressBar` (brand, goal, budget com "passou X%", linha de corte), `StatusList` + `StatusItem` (Em dia, Atenção, Falta), `KeyValueList`, `Amount` (+/− com cor), `Skeleton`, `Avatar`, `AvatarGroup` |
| Estrutura | `Card` (surface, raised, panel), `Dialog` (folha de baixo no celular), `Tabs` (line, pill), `ToastProvider` + `useToast`, `Tooltip`, `Disclosure`, `Accordion` + `AccordionItem` |
| Navegação | `AppHeader`, `NavBar` (tabs, pills, bottom; `linkAs` pro Link do Next.js; `aria-current`), `Steps`, `NumberGrid` (mapa de questões), `ColorModeToggle` + `useColorMode` + `colorModeScript` |
| Padrões | `StatCard`, `TransactionTable` (telas largas), `TransactionList` + `TransactionListItem` (celular, abre e fecha), `EmptyState`, `TicketCard` (degradê com canhoto), `EditableTable` (edição imediata ou rascunho explícito por linha, responsiva), `ShareBar` (partes de um total), `BarList` (barras horizontais com linha de corte), `Countdown` + `useCountdown`, `SpeechPlayer` (voz do navegador), `SourceList`, `CodeBlock` |
| Gráficos (`@williange/ui/charts`) | `BarChart` (agora com `orientation="horizontal"` e `reference`), `LineChart`, `DonutChart` (Recharts, opcional) |
| Marca Pista (`@williange/ui/brands/pista`) | `PistaLogo`, `PistaMark`, `pistaIcons` (13 pictogramas: home, exam, routes, english, plan, timer, source, plane, book, chart, speaker, settings, ticket) |
| Utilidades | `formatBRL`, `formatSignedBRL`, `formatNumber`, `formatPercent`, `formatDay`, `parseBRL`, `formatCentsInput`, `formatClock`, `daysUntil`, `cn`, `icons` |

Tamanho (0.2): núcleo 73 KB (16,4 KB gzip), gráficos 8 KB (2,3 KB gzip) sem Recharts, marca Pista 5 KB (1,4 KB gzip), CSS 63 KB (9,6 KB gzip).

## Usar num app (Next.js)

```css
/* app/globals.css (a primeira linha importa com Tailwind v4; sem Tailwind é inofensiva) */
@layer theme, base, ds-ui, components, utilities;
@import "@williange/tokens/css/somar.css";   /* ou pista.css / prateleira.css / casal.css / casa.css */
@import "@williange/ui/styles.css";
```

```tsx
// app/layout.tsx: o tema vai no <html>, porque Dialog, Select, Tooltip e Toast abrem num portal no <body>
<html lang="pt-BR" data-app="somar">
  <body>
    <TooltipProvider><ToastProvider>{children}</ToastProvider></TooltipProvider>
  </body>
</html>
```

```tsx
import { Button, Field, Input, StatCard, TransactionTable, formatBRL } from '@williange/ui';
import { BarChart } from '@williange/ui/charts';

<StatCard label="Saiu" value={formatBRL(5835.1)} delta={{ value: 0.12, upIs: 'bad', label: 'vs. novembro' }} />
<BarChart title="Entrada e saída" x="mes" data={meses} format={formatBRL}
  series={[{ key: 'entrada', label: 'Entrada', color: 'success' }, { key: 'saida', label: 'Saída', color: 'danger' }]} />
```

Todo `.js` sai com `"use client"` no topo, então funciona importado direto de um Server Component.

## Controles numéricos exatos

`DecimalInput`, `MoneyInput` e `QuantityStepper` usam **strings decimais canônicas**, não números de ponto flutuante: `"1234.56"`, `"-0.125"` ou `null` (vazio). O controle mostra a vírgula decimal e formata milhares ao sair do campo, mantendo a precisão. A API aceita somente valores/limites canônicos com ponto decimal.

```tsx
import { DecimalInput, Field, MoneyInput, QuantityStepper } from '@williange/ui';
import { useState } from 'react';

function ExemploNumerico() {
  const [taxa, setTaxa] = useState<string | null>('0.123456');
  const [reais, setReais] = useState<string | null>('1250.50');
  const [kg, setKg] = useState<string | null>('1.25');
  return <>
    <Field label="Taxa de conversão" required>
      <DecimalInput value={taxa} onValueChange={setTaxa} precision={6} min="0" name="taxa" />
    </Field>
    <Field label="Valor em reais">
      <MoneyInput value={reais} onValueChange={setReais} allowNegative name="valor" />
    </Field>
    <Field label="Quantidade em kg" hint="Passo de 0,25 kg; use os botões ou as setas.">
      <QuantityStepper value={kg} onValueChange={setKg} precision={2}
        min="0" max="5" step="0.25" suffix="kg"
        incrementLabel="Aumentar farinha" decrementLabel="Diminuir farinha" />
    </Field>
  </>;
}
```

- `precision`: máximo de casas decimais, de 0 a 18 (padrão 6); sem arredondamento. `minimumFractionDigits` define só a apresentação. `MoneyInput` usa duas casas e aceita colar um prefixo R$. Não equivale a `CurrencyInput`: o último continua com a API legada em centavos inteiros.
- Digitação pt-BR: `1.234,56`, `1234,56` e `1234.56` valem o mesmo. Um único ponto com três algarismos após ele, como `1.234`, é ambíguo e fica inválido (use `1234` ou `1,234`). Agrupamentos malformados, expoentes, casas a mais ou negativos sem `allowNegative` não passam.
- Limites `min`/`max` em strings canônicas. Quantidade começa em `min` (padrão `"0"`) se não houver valor inicial. Botões e setas ↑/↓ aplicam o passo exato a um valor válido; não arredondam, não ultrapassam limites, nem inventam valor se vazio/inválido. Customize os rótulos dos botões em listas. `disabled` e `readOnly` bloqueiam os ajustes.
- `onValueChange` só recebe valores válidos; em uso controlado, atualize o estado sincronicamente. Se o app rejeitar/adiar a mudança, o rascunho válido mas não confirmado fica visível inclusive após desfocar, com mensagem e envio bloqueado até o valor controlado corresponder; não entra no FormData. Normalizar apenas zeros finais não muda o valor numérico, e o FormData usa a string canônica confirmada pelo app. Rascunho inválido também fica visível, com mensagem associada ao campo, sem substituir o último valor válido. `onValidationChange` entrega `{ valid: true, value }` ou `{ valid: false, reason, message }` (inclusive mudanças externas), útil para bloquear ações personalizadas. Um formulário HTML com `name` recebe o valor canônico no FormData; a validação nativa impede envio inválido, e campos inválidos/desabilitados não entram no FormData. Para ações fora do formulário, confira `valid` antes de usar o estado.
- `Field` mantém label, dica, obrigatoriedade e erro externo associados ao controle visível. Use `aria-label` em controles sem `Field`. Valores muito grandes continuam precisos: até 80 algarismos, sem conversão para JS Number. Utilize `parseDecimalInput`, `validateDecimalValue`, `formatDecimal` e `stepDecimal` quando necessário fora dos componentes.

## Regras embutidas

- **Cor de gráfico**: séries sem cor ciclam `chart-1..4` (paleta de dados, fora da marca). `success`/`danger` só pra entrada, saída e estouro (regra do Somar, vale pros três).
- **Estado nunca é só cor**: `Badge` traz ícone por tom; `StatCard` tem seta + palavra escondida ("subiu", "caiu"); `TransactionTable` sempre mostra `+` ou `−`.
- **Acessibilidade**: `Field` liga `aria-describedby`/`aria-invalid`; gráficos são `<figure>` com título e uma tabela escondida com os mesmos dados; alvos de toque de 44 px; foco visível com `--ds-color-focus`; animações desligam com `prefers-reduced-motion`.
- **Sobrescrever**: tudo fica em `@layer ds-ui`, então qualquer CSS do app ganha sem `!important`. Classes com prefixo `ui-`.
- **Tailwind v4**: o reset (`@layer base`) apagava fundo e espaçamento de botões e campos quando o `ds-ui` era declarado antes dele. A ordem `theme, base, ds-ui, components, utilities` resolve: o reset fica embaixo e os utilitários (`className="mt-4"`) ainda ganham dos componentes.
- **Fundo com degradê**: `Card variant="panel"`, `StatCard variant="panel"` e `TicketCard` usam `--ds-color-on-gradient` (no Pista claro o degradê é amarelo e o texto é grafite). Botões em cima deles: `variant="inverse"` (cheio) e `"inverse-outline"` (contorno). Num painel liso escuro, marque o contêiner com `data-surface="panel"`.

## Testes

`pnpm --filter @williange/ui test`: 114 testes (Vitest + Testing Library + axe): teclado (Select, Tabs, Switch, Esc no Dialog e foco de volta), ligações aria, regras de cor do StatCard e da tabela, tabela escondida dos gráficos, CSS sem cor fixa e com toda `var(--ds-*)` existente em todos os temas.
`pnpm --filter @williange/docs test`: cada história do Storybook em todos os temas × claro/escuro com axe.
Contraste fica nos testes de `@williange/tokens` (jsdom não calcula cor).


### EditableTable: edição por linha

O modo existente continua padrão (`editMode="immediate"`, alterações imediatas). Para edição explícita use `editMode="row"`: apenas Salvar emite a nova lista ao consumidor. Cancelar/Esc descartam o rascunho, nova linha não entra na lista ou total até confirmar. O consumidor possui `rows`, fornece um `id` único e estável e guarda os dados em `onRowsChange` (pode ser assíncrona; rejeição mantém o rascunho). `minRows` impede remoção abaixo do mínimo. Se um campo editável mudar externamente enquanto está em edição, o componente exige cancelar/reabrir para não substituir a versão mais recente.

```tsx
<EditableTable
  editMode="row"
  caption="Amostras"
  rows={rows}
  onRowsChange={setRows}
  newRow={() => ({ id: crypto.randomUUID(), nome: "", qtd: null, valor: null, mes: "" })}
  columns={[
    { key: "nome", header: "Amostra", required: true },
    { key: "qtd", header: "Quantidade", type: "number", min: 0, step: "any" },
    { key: "valor", header: "Valor", type: "currency", required: true },
    { key: "mes", header: "Mês", type: "month" },
  ]}
/>
```

- Os valores monetários da coluna `currency` são **centavos inteiros**; o rascunho textual inválido não salva o valor anterior. `number` usa um número JS (sem arredondamento explícito), não serve para precisão decimal arbitrária; `month` e `date` guardam strings ISO. `min/max/step` são nas unidades do valor (centavos para currency). `required`, limites e `validate(value,row)` dão erro por campo; `readOnly` e `renderCell(row)` exibem colunas, inclusive resultados e status. ID não é editável no modo por linha.
- `renderEditor(ctx)` permite usar um componente controlado específico. Passe `id`, `label` (aria-label), `invalid`, `required`, `disabled`, `describedBy` (aria-describedby) e `onChange` ao controle focalizável. Se mantiver texto inválido internamente, chame `ctx.reportError(mensagem)` e limpe com `undefined` quando corrigir; não deixe a tabela salvar o último valor válido silenciosamente.
- A tabela empilha os campos no contêiner até 720 px (`stackAt={480|560|720|false}`); não duplica os controles. Tab percorre os campos, Enter confirma a partir de campos de texto/número, Ctrl/Cmd+Enter confirma, Esc cancela, e o foco retorna à ação da linha. O Select aberto responde às próprias teclas primeiro. Use a galeria "EditableTable: edição por linha" para ver o comportamento nos temas.
