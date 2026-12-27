# `@williange/ui`

Componentes React em cima dos primitivos Radix, estilizados **só** pelos tokens semânticos de `@williange/tokens`. Nenhuma cor fixa: o CSS usa 63 variáveis `--ds-*` diferentes e um teste trava qualquer hex, `rgb()` ou nome de cor.

| Grupo | Componentes |
|---|---|
| Base | `Button` (primary, secondary, ghost, danger; sm/md/lg; `loading`, `asChild`), `Field` (rótulo + dica + erro), `Input` (prefixo/sufixo), `Select`, `Checkbox` (com indeterminado), `Switch`, `Badge` (neutral, success, warning, danger, info, brand) |
| Estrutura | `Card` (surface, raised, panel), `Dialog` (folha de baixo no celular), `Tabs` (line, pill), `ToastProvider` + `useToast`, `Tooltip` |
| Padrões | `StatCard` (card de número com variação), `TransactionTable` (tabela de lançamentos), `EmptyState` |
| Gráficos (`@williange/ui/charts`) | `BarChart`, `LineChart`, `DonutChart` (Recharts, opcional) |

Tamanho: núcleo 23 KB (5,4 KB gzip), gráficos 7,4 KB (2,1 KB gzip) sem Recharts, CSS 26 KB (4,8 KB gzip).

## Usar num app (Next.js)

```css
/* app/globals.css */
@import "@williange/tokens/css/somar.css";   /* ou pista.css / prateleira.css */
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

## Regras embutidas

- **Cor de gráfico**: séries sem cor ciclam `chart-1..4` (paleta de dados, fora da marca). `success`/`danger` só pra entrada, saída e estouro (regra do Somar, vale pros três).
- **Estado nunca é só cor**: `Badge` traz ícone por tom; `StatCard` tem seta + palavra escondida ("subiu", "caiu"); `TransactionTable` sempre mostra `+` ou `−`.
- **Acessibilidade**: `Field` liga `aria-describedby`/`aria-invalid`; gráficos são `<figure>` com título e uma tabela escondida com os mesmos dados; alvos de toque de 44 px; foco visível com `--ds-color-focus`; animações desligam com `prefers-reduced-motion`.
- **Sobrescrever**: tudo fica em `@layer ds-ui`, então qualquer CSS do app ganha sem `!important`. Classes com prefixo `ui-`.

## Testes

`pnpm --filter @williange/ui test`: 30 testes (Vitest + Testing Library + axe): teclado (Select, Tabs, Switch, Esc no Dialog e foco de volta), ligações aria, regras de cor do StatCard e da tabela, tabela escondida dos gráficos, CSS sem cor fixa e com toda `var(--ds-*)` existente nos três temas.
`pnpm --filter @williange/docs test`: cada história do Storybook nos 3 temas × claro/escuro com axe (78 casos).
Contraste fica nos testes de `@williange/tokens` (jsdom não calcula cor).
