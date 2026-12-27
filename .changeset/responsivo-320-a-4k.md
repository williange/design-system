---
"@williange/tokens": minor
"@williange/ui": minor
---

Responsivo de 320px a 4K.

- Tokens: breakpoints (sm 640 a 2xl 1536, iguais ao Tailwind, mais 3xl 1920, 4xl 2560 e 5xl 3840), larguras de conteúdo (narrow, content, wide, prose), margem lateral e espaço de seção fluidos, tipografia fluida com clamp(), `css/media.css` (@custom-media) e, no TS, `breakpoints`, `containers`, `media`, `fluid`, `zoom`, `largeScreen`.
- Telas muito largas: conteúdo passa de 1200 pra 1440px a partir de 1920. Sem escala do sistema, a página inteira cresce por zoom: 1,5x a partir de 2560 e 2x a partir de 3840. Desliga com `data-zoom="off"` no `<html>`.
- UI: `Container`, `Section`, `Grid`, `Stack`, `PageHeader`, `useMediaQuery`, `useBreakpoint`, `useScrollEdges`. `AppHeader` ganha `width`.
- Toque: em tela de toque, botão sm, botão de ícone, fechar de aviso, abas em pílula, item de select e cursor do slider sobem pra 44px; campo nunca abaixo de 16px (sem zoom no iPhone).
- Tabelas: `TransactionTable` e `EditableTable` ganham `layout` (`auto` padrão, `table`, `stack`): viram cartões quando a caixa tem menos de 640px.
- Abas, NavBar e botões colados que rolam de lado: borda desbotada do lado que tem mais e item atual sempre à vista.
- Gráficos: altura acompanha a largura quando `height` não é passado; rótulos do eixo não se sobrepõem.
- Correção: texto só pra leitor de tela dentro de tabela alargava a página no celular (472px numa tela de 320).
