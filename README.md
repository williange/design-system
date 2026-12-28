# Design system dos apps (`@williange`)

Uma base de tokens com **um tema por app**, cada um em claro e escuro, e os componentes React (Radix) em cima dela.

| Pacote | O que é |
|---|---|
| `packages/tokens` → `@williange/tokens` | Fonte DTCG em `src/`, build com Style Dictionary 5. Gera CSS vars, tema Tailwind v4, preset Tailwind v3, objeto TS (web e React Native), JSON |
| `packages/ui` → `@williange/ui` | Componentes React (Radix) estilizados só pelos tokens. Ver `packages/ui/README.md` |
| `apps/docs` → `@williange/docs` | Storybook 11 com troca de app e modo + prévia estática de um arquivo (`preview/index.html`) |

**Levar pra um app:** veja [`docs/USO-NOS-APPS.md`](docs/USO-NOS-APPS.md) (instalação pelo GitHub Packages, CSS do tema, Tailwind e o trecho pro CLAUDE.md do app).

## Temas

| Tema | App | Origem | Provisórios (claro) |
|---|---|---|---|
| `somar` | Somar / FinanceHub | `somar/design-tokens/` do canal financehub | 29 de 64 (estados com fundo, painel, degradê, tipografia) |
| `pista` | App ANAC | `app-anac/src/app/globals.css` | 25 de 64 (gráficos, fundos de estado, tipografia) |
| `prateleira` | Estoque de casa | `estoque-casa/design-tokens/` | 13 de 64 (acento, painel, gráficos, degradê) |
| `casal` | Site do casal | derivado na 0.3 (sem identidade escolhida) | todos (vinho, creme, dourado; Fraunces + Nunito Sans) |
| `casa` | Homepage do servidor de casa | derivado na 0.3 (sem identidade escolhida) | todos (ardósia, azul, laranja; Space Grotesk + Inter) |

Provisório = o app ainda não tinha esse papel e eu derivei o valor. Fica marcado em `$extensions.ds.status` e aparece com selo nos docs. Lista completa em `dist/json/meta.json`.

## Camadas

1. **Primitivos** (`src/base/`): paletas por marca (`color.somar.coral.500`), escala de espaço (base 4 px), tamanhos de fonte, raios, durações, curvas, famílias.
2. **Semântica** (`src/themes/<tema>/`): o contrato igual pra todos os apps. `light.json` e `dark.json` só têm cor; `common.json` tem fonte, peso, raio e tipografia por papel.

Contrato de cor (33): `bg surface surface-raised ink ink-muted line primary on-primary primary-text accent on-accent highlight on-highlight panel on-panel focus success(-bg) danger(-bg) on-danger warning(-bg) info(-bg) neutral(-bg) chart-1..4 gradient-start gradient-end`.

Regras que vieram dos canais: no Somar o coral é só marca, gráfico em azul/roxo/ciano/cinza, verde e vermelho só pra entrada/saída/estouro (`success`/`danger`). No Prateleira verde nunca é estado: `success` aponta pro cinza "Em dia".

## Uso

```css
/* app/globals.css (Next.js + Tailwind v4) */
@import "tailwindcss";
@import "@williange/tokens/css/somar.css";
@import "@williange/tokens/tailwind/theme.css";
```

```tsx
<button className="bg-primary text-on-primary rounded-md font-display min-h-11">Salvar</button>
```

```ts
import { getTheme, vars } from '@williange/tokens';
const t = getTheme('pista', 'dark');   // RN: t.space[4] === 16, t.radius.md === 6
style={{ color: vars.color.ink }}       // 'var(--ds-color-ink)'
```

Escuro: segue o sistema; `data-theme="dark"` ou `"light"` no `<html>` força. Variáveis usam o prefixo neutro `--ds-` (não muda quando o escopo mudar).

## Comandos

| Comando | Faz |
|---|---|
| `pnpm build` | Gera `packages/tokens/dist` |
| `pnpm test` | Chaves iguais em todos os temas, contraste WCAG, tipos TS, Tailwind v4 compila, preset v3 |
| `pnpm --filter @williange/docs test:browser` | QA Chromium da galeria em 5 temas × 2 modos × 5 larguras (rode `pnpm build && pnpm gallery` e `pnpm --filter @williange/docs exec playwright install chromium` antes) |
| `pnpm storybook` | Storybook em :6006 |
| `pnpm --filter @williange/docs preview` | Gera a prévia estática |
| `pnpm rename-scope @novo` | Troca o escopo em todo o repo |
| `pnpm changeset` | Registra mudança de versão |

## Publicação

- O workflow `Release` publica no GitHub Packages (privado) a cada push na `main` as versões que ainda não estão no registro. Mudança nova entra com `pnpm changeset`, e o workflow abre o PR de versão.
- A troca de cada app pro design system fica com o repo do app (guia em `docs/USO-NOS-APPS.md`).
