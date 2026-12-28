# Como um app usa o design system

Guia curto pra levar um app (Somar, ANAC, estoque, IRPF, sites) pro `@williange/tokens` + `@williange/ui`.

## 1. Instalar (GitHub Packages, privado)

Os pacotes ficam no registro privado da conta `williange`. Cada push na `main` deste repo publica as versões novas (workflow `Release`).

`.npmrc` na raiz do app (pode ir pro git: não tem segredo):

```ini
@williange:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

O token é um *personal access token (classic)* do GitHub com `read:packages`, numa variável de ambiente:

| Onde | Como |
|---|---|
| Máquina local | `export GITHUB_PACKAGES_TOKEN=ghp_...` no `~/.zshrc`/`~/.bashrc` |
| Vercel | Project → Settings → Environment Variables → `GITHUB_PACKAGES_TOKEN` (todos os ambientes) |
| GitHub Actions do app | `env: GITHUB_PACKAGES_TOKEN: ${{ secrets.GITHUB_TOKEN }}` só funciona se o app estiver na mesma conta e o pacote der acesso ao repo (Package settings → Manage Actions access). Senão, um secret com o PAT |

```bash
pnpm add @williange/tokens @williange/ui
pnpm add recharts            # só se usar @williange/ui/charts
```

## 2. Tema e CSS

```css
/* app/globals.css */
/* 1ª linha, antes de qualquer @import: ordem das camadas. Sem ela, no Tailwind v4 o reset (base)
   ganha dos componentes e apaga fundo e espaçamento de botões e campos. */
@layer theme, base, ds-ui, components, utilities;

@import "@williange/tokens/css/somar.css";      /* somar | pista | prateleira | casal | casa */
@import "@williange/ui/styles.css";

/* Com Tailwind v4, adicione também (utilitários bg-primary, text-ink, rounded-md…): */
@import "tailwindcss";
@import "@williange/tokens/tailwind/theme.css";
```

A partir da 0.2 o `styles.css` já traz essa linha, mas ela só vale se for a primeira declaração de camadas da página. Com o Next.js juntando CSS, não dá pra garantir, então mantenha no topo do `globals.css`.

Tailwind v3: `presets: [require('@williange/tokens/tailwind/preset')]` no `tailwind.config.js`.

```tsx
// app/layout.tsx
import { ToastProvider, TooltipProvider } from '@williange/ui';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-app no <html>: Dialog, Select, Tooltip e Toast abrem em portal no <body>.
    // Escuro segue o sistema; data-theme="dark" | "light" força.
    <html lang="pt-BR" data-app="somar">
      <body>
        <TooltipProvider><ToastProvider>{children}</ToastProvider></TooltipProvider>
      </body>
    </html>
  );
}
```

Os componentes já saem com `"use client"`, então dá pra importar de Server Components.

Tema auto/claro/escuro com escolha da pessoa: ponha `<script dangerouslySetInnerHTML={{ __html: colorModeScript() }} />` no `<head>` (evita piscar) e `<ColorModeToggle />` onde quiser a troca. Fontes: o Pista usa Archivo com largura variável (`wdth` 75..100); carregue a faixa de largura, porque os títulos usam `font-stretch: var(--ds-type-title-stretch)` (82% no Pista, 100% nos outros).

## 3. Usar

```tsx
import { Button, Field, Input, StatCard, TransactionTable, formatBRL } from '@williange/ui';
import { BarChart } from '@williange/ui/charts';
```

Catálogo completo: `packages/ui/README.md` e o Storybook (`pnpm storybook` neste repo).

```tsx
import { AppHeader, NavBar, ProgressBar, CurrencyInput, EditableTable, Alert } from '@williange/ui';
import { PistaLogo, pistaIcons } from '@williange/ui/brands/pista'; // só o app da ANAC
import Link from 'next/link';

<AppHeader logo={<Link href="/"><PistaLogo /></Link>}
  nav={<NavBar linkAs={Link} current={pathname} items={[{ href: '/', label: 'Início', icon: <pistaIcons.home /> }]} />} />
<ProgressBar label="Mercado" tone="budget" value={gasto} max={limite} valueText={`${formatBRL(gasto)} de ${formatBRL(limite)}`} />
<CurrencyInput value={centavos} onValueChange={setCentavos} />   {/* aceita 1.234,56 e devolve centavos */}
```

## 3b. Trocar componentes locais (0.2)

| Era local no app | Agora no `@williange/ui` |
|---|---|
| Somar `ds-pending.tsx`: Amount, ProgressBar, ShareBar, AvatarGroup, Skeleton, AppHeader/NavBar, TransactionListItem, Disclosure, FileInput | `Amount`, `ProgressBar tone="budget"/"goal"`, `ShareBar`, `AvatarGroup`, `Skeleton`, `AppHeader` + `NavBar`, `TransactionList` + `TransactionListItem`, `Disclosure`, `FileInput` |
| ANAC: cartão de embarque, cronômetro, alternativas, mapa de questões, slider, gráfico com corte, filtros "Todas", etapas, troca de tema, cabeçalho, ícones, logo, frase com voz, fontes | `TicketCard`, `useCountdown` + `Countdown` + `daysUntil`, `RadioGroup variant="card"` (com `status`), `NumberGrid`, `Slider`, `BarList target` ou `BarChart reference`, `ToggleGroup`/`FilterChips allOption="Todas"`, `Steps`, `ColorModeToggle`, `AppHeader` + `NavBar`, `@williange/ui/brands/pista`, `SpeechPlayer`, `SourceList` |
| ANAC: painel com texto ilegível no claro, botão no painel escuro, título condensado | já corrigidos: `Card variant="panel"` usa `on-gradient`; `Button variant="inverse"`/`"inverse-outline"`; `--ds-type-title-stretch` |
| IRPF: tabela editável, campo em reais, textarea, checkboxes com título, filtros, navegação, seção que abre e fecha, código com copiar, barras horizontais, barra de progresso, checklist, rótulo e valor, aviso | `EditableTable`, `CurrencyInput` (+ `parseBRL`), `Textarea`, `CheckboxGroup`, `FilterChips`, `NavBar`, `Disclosure`/`Accordion`, `CodeBlock`, `BarList` ou `BarChart orientation="horizontal"`, `ProgressBar`, `StatusList` + `StatusItem`, `KeyValueList`, `Alert` |

Dinheiro em formulário: guarde centavos (inteiro). `CurrencyInput`, `EditableTable` (coluna `currency`) e `Amount cents` falam centavos; `formatBRL` e `StatCard` recebem reais.

React Native: só os tokens (`import { getTheme } from '@williange/tokens'`). Os componentes são só pra web.

## 3c. Trocar componentes locais dos sites (0.3)

Os sites guardam as peças que faltavam em `src/pendente-ds/`. Na 0.3:

| Era local no site | Agora no `@williange/ui` |
|---|---|
| Menu lateral, barra do topo, navegação do celular | `Sidebar` (grupos, `current`, `linkAs`), `AppHeader`, `MobileNav` (gaveta; `{(close) => <Sidebar onNavigate={close} />}`), tudo junto em `AppShell` |
| Abas embaixo (homepage) | `BottomTabs` (abas de conteúdo, fixas embaixo abaixo de 1024px, pílulas no topo acima). Pra trocar de página, `NavBar variant="bottom"` |
| Barra de navegação do site e abertura com foto | `AppHeader variant="overlay"` por cima de `Hero` (`image`, `eyebrow`, `serif`, `size`) |
| Medidor | `Gauge` (`bands` com tom e palavra, `target`) |
| Tabela densa que vira lista no celular | `ResponsiveTable` (`primary` vira o título do cartão, `hideOnList`, `stackAt`) |
| Gráfico de várias linhas com série tracejada | `LineChart` com `series[].dashed` e `color: 'chart-ref'`; linha de corte com `reference` |
| Barras + linha | `ComboChart` (`bars` e `lines`) |
| Lista de barras, barra de progresso, controle deslizante | já na 0.2: `BarList`, `ProgressBar`, `Slider` |
| Linha do tempo, galeria em colunas, grade de fotos | `Timeline` (`layout="side"`, `headingLevel`), `MasonryGallery`, `PhotoGrid` (lightbox com setas) |
| Tile de app com status, ícones do tempo | `AppTile` (`status` online/offline/degraded/unknown), `WeatherIcon` + `weatherFromWmo(code, isDay)` ou `weatherFromHA(state)` |
| Tamanho display, fonte serif, cor de série de referência, trilho, largura do menu | `--ds-type-display-*` / `.ui-display`, `--ds-font-serif` / `.ui-serif`, `--ds-color-chart-ref`, `--ds-size-track`, `--ds-size-sidebar` |
| Tema próprio | `@williange/tokens/css/casal.css` (site do casal) e `casa.css` (homepage). Valores provisórios: troque em `packages/tokens/src/themes/` quando escolher a identidade |
| Ajustes locais: tabela do gráfico esticando a página, `Select` sem valor vazio | corrigidos: pode tirar o contorno local; `Select` aceita `{ value: '', label: 'Todas' }` e devolve `""` |

## 3d. Responsivo, de 320px a 4K (0.4)

| Largura | Breakpoint | O que muda sozinho |
|---|---|---|
| < 480 | (base) | Celular pequeno: lista de lançamentos e passos mais compactos |
| 480 | `xs` | Celular grande |
| < 640 | até `sm` | Uma coluna; tabela vira cartões; diálogo vira folha de baixo; toast no topo |
| 640 | `sm` | Grades em 2 colunas onde cabe |
| 768 | `md` | Navegação do AppHeader volta pra mesma linha |
| 1024 | `lg` | Menu lateral do `AppShell` aparece; `BottomTabs` sobem pro topo |
| 1280 / 1536 | `xl` / `2xl` | Títulos já no máximo (cresceram ~25% desde 375) |
| 1920 | `3xl` | Conteúdo de 1200 → 1440px; corpo do texto +1px |
| 2560 | `4xl` | Página inteira com zoom 1,5x (fica como numa tela de 1707px) |
| 3840 | `5xl` | Zoom 2x (fica como um Full HD, só que nítido) |

- Media query não lê `var()`. Use `@media (width >= 48rem)`, o Tailwind (`md:`, `3xl:`, `max-w-content`, `px-gutter`, `py-section`), `@custom-media` de `@williange/tokens/css/media.css` ou, em JS, `media`/`breakpoints` do pacote de tokens e `useMediaQuery`/`useBreakpoint` do UI.
- Estrutura da tela: `<AppHeader>` + `<Container as="main">` (`width`: `content` padrão, `narrow`, `wide`, `prose`, `full`) + `<PageHeader>` + `<Grid min="14rem" maxColumns={4}>`. Não ponha `max-width` na mão.
- Zoom em 2K/4K: é a regra única pra tela muito larga (substitui a escala local do IRPF em 2300/3200 e o zoom local dos sites). Só entra quando a tela não tem escala do sistema (com Windows 150% ou Retina a largura em CSS já é menor). Desliga com `<html data-zoom="off">`. Com zoom, não use `100vw` em largura (o zoom multiplica): use `100%`.
- Tabelas: `TransactionTable`/`EditableTable` com `layout="auto"` (padrão) viram cartões quando a própria caixa tem menos de 640px, mesmo num desktop. `layout="table"` deixa sempre tabela (rola de lado).
- Abas, NavBar e botões colados que não cabem rolam de lado com a borda desbotada, e o item atual fica sempre à vista. Nada a fazer no app.
- Toque: em tela de toque os controles compactos sobem pra 44px; campo de texto nunca fica abaixo de 16px (o iPhone dá zoom no foco se for menor).
- Teste: `pnpm --filter @williange/docs e2e` roda a prévia num Chromium em 320, 375, 768, 1280, 1920, 2560 e 3840 px.

## 4. Regras pro app (copie pro CLAUDE.md do app)

```md
## Design system

Este app usa o design system `williange/design-system` (pacotes `@williange/tokens` e `@williange/ui`, tema `<somar|pista|prateleira|casal|casa>`).

- Use os componentes de `@williange/ui` (e `@williange/ui/charts` pra gráficos) antes de escrever um componente próprio.
- Se algo não existir no design system, crie no repo `williange/design-system` (componente em `packages/ui`, com história no Storybook em todos os temas e teste) e depois use aqui. Não crie a versão local.
- Nenhuma cor, raio, espaço ou fonte fixa no app: só tokens (`var(--ds-*)` ou as classes Tailwind do `theme.css`).
- Estado nunca só por cor: ícone ou palavra junto (`Badge`, sinal +/− nos valores).
- Gráficos: séries em `chart-1..4`, referência (meta, plano) em `chart-ref` tracejada; `success`/`danger` só pra entrada, saída e estouro.
- Responsivo: página com `Container` + `Grid` + `PageHeader`; breakpoints só os dos tokens (xs 480, sm 640 … 5xl 3840); sem escala ou zoom próprio pra tela grande (o design system já dá zoom 1,5x em 2560 e 2x em 3840); nada de `100vw` em largura.
- Guia de instalação e uso: `docs/USO-NOS-APPS.md` no repo do design system.
```

## 5. Criar algo que falta

1. Branch no `williange/design-system`.
2. Componente em `packages/ui/src/components/`, exportado em `src/index.ts`, estilo em `src/styles.css` só com `var(--ds-*)` (o teste trava cor fixa).
3. História em `apps/docs/src/*.stories.tsx` (o teste das histórias roda em todos os temas × 2 modos com axe) e teste em `packages/ui/test/`.
4. Se faltar token, o token entra em `packages/tokens` em todos os temas (e o tema novo entra em `ds.config.json`).
5. `pnpm changeset` (minor pra componente novo, patch pra correção), PR, merge. O workflow abre o PR de versão; ao mergear esse, publica.
