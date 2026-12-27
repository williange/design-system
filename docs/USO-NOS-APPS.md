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
@import "@williange/tokens/css/somar.css";      /* somar | pista | prateleira */
@import "@williange/ui/styles.css";

/* Com Tailwind v4, adicione também (utilitários bg-primary, text-ink, rounded-md…): */
@import "tailwindcss";
@import "@williange/tokens/tailwind/theme.css";
```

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

## 3. Usar

```tsx
import { Button, Field, Input, StatCard, TransactionTable, formatBRL } from '@williange/ui';
import { BarChart } from '@williange/ui/charts';
```

Catálogo completo: `packages/ui/README.md` e o Storybook (`pnpm storybook` neste repo).

React Native: só os tokens (`import { getTheme } from '@williange/tokens'`). Os componentes são só pra web.

## 4. Regras pro app (copie pro CLAUDE.md do app)

```md
## Design system

Este app usa o design system `williange/design-system` (pacotes `@williange/tokens` e `@williange/ui`, tema `<somar|pista|prateleira>`).

- Use os componentes de `@williange/ui` (e `@williange/ui/charts` pra gráficos) antes de escrever um componente próprio.
- Se algo não existir no design system, crie no repo `williange/design-system` (componente em `packages/ui`, com história no Storybook nos três temas e teste) e depois use aqui. Não crie a versão local.
- Nenhuma cor, raio, espaço ou fonte fixa no app: só tokens (`var(--ds-*)` ou as classes Tailwind do `theme.css`).
- Estado nunca só por cor: ícone ou palavra junto (`Badge`, sinal +/− nos valores).
- Gráficos: séries em `chart-1..4`; `success`/`danger` só pra entrada, saída e estouro.
- Guia de instalação e uso: `docs/USO-NOS-APPS.md` no repo do design system.
```

## 5. Criar algo que falta

1. Branch no `williange/design-system`.
2. Componente em `packages/ui/src/components/`, exportado em `src/index.ts`, estilo em `src/styles.css` só com `var(--ds-*)` (o teste trava cor fixa).
3. História em `apps/docs/src/*.stories.tsx` (o teste das histórias roda em 3 temas × 2 modos com axe) e teste em `packages/ui/test/`.
4. Se faltar token, o token entra em `packages/tokens` nos três temas.
5. `pnpm changeset` (minor pra componente novo, patch pra correção), PR, merge. O workflow abre o PR de versão; ao mergear esse, publica.
