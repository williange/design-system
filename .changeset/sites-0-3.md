---
"@williange/ui": minor
"@williange/tokens": minor
---

O que os sites e a homepage da casa pediram (layout, dados, fotos), dois temas novos e duas correções.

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
