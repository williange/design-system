import { defineConfig } from 'tsup';

// Duas entradas: o núcleo e os gráficos (Recharts fica opcional pra quem não usa).
// "use client" é colocado no topo de cada .js por scripts/postbuild.mjs (o bundler descarta diretivas).
export default defineConfig({
  entry: { index: 'src/index.ts', charts: 'src/charts.ts', 'brands/pista': 'src/brands-pista.ts' },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: ['react', 'react-dom', 'recharts', '@williange/tokens'],
});
