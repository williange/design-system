import type { Transaction } from '@williange/ui';

// Dados de exemplo (fictícios) usados nas histórias.
export const TX: Transaction[] = [
  { id: '1', date: '2026-12-05', description: 'Salário', category: 'Renda', amount: 9120 },
  { id: '2', date: '2026-12-08', description: 'Mercado Cestto', category: 'Mercado', amount: -412.37 },
  { id: '3', date: '2026-12-10', description: 'Aluguel', category: 'Casa', amount: -3300 },
  { id: '4', date: '2026-12-12', description: 'IFD*Pizzaria', category: 'Delivery', amount: -86.9, status: { label: 'A confirmar', tone: 'warning' } },
  { id: '5', date: '2026-12-15', description: 'Reembolso plano', category: 'Saúde', amount: 180 },
  { id: '6', date: '2026-12-18', description: 'Combustível', category: 'Transporte', amount: -250 },
];
export const MESES = [
  { mes: 'jul', entrada: 8800, saida: 6350 },
  { mes: 'ago', entrada: 8800, saida: 5980 },
  { mes: 'set', entrada: 9120, saida: 6720 },
  { mes: 'out', entrada: 9120, saida: 6100 },
  { mes: 'nov', entrada: 9120, saida: 5200 },
  { mes: 'dez', entrada: 9300, saida: 5835.1 },
];
export const CATEGORIAS = [
  { name: 'Casa', value: 3300 },
  { name: 'Mercado', value: 1180 },
  { name: 'Transporte', value: 690 },
  { name: 'Outros', value: 665.1 },
];
export const SIMULADOS = [
  { mat: 'Regulamentação', acertos: 16 },
  { mat: 'Emergência', acertos: 13 },
  { mat: 'Primeiros socorros', acertos: 17 },
  { mat: 'Conhecimentos gerais', acertos: 15 },
];
