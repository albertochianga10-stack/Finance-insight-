/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurrencyType, CurrencyConfig, Transaction, PlannedExpense, Category } from './types';

export const CURRENCIES: Record<CurrencyType, CurrencyConfig> = {
  KZ: {
    code: 'KZ',
    symbol: 'Kz',
    name: 'Kwanza Angolano',
    rateToUSD: 0.0012, // 1 Kz = 0.0012 USD (or ~833 Kz per 1 USD)
    flagUrl: 'AO'
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'Dólar Americano',
    rateToUSD: 1.0,
    flagUrl: 'US'
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro',
    rateToUSD: 1.08,
    flagUrl: 'EU'
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    name: 'Libra Esterlina',
    rateToUSD: 1.27,
    flagUrl: 'GB'
  }
};

// Convert currency helper
export function convertCurrency(
  amount: number,
  from: CurrencyType,
  to: CurrencyType
): number {
  if (from === to) return amount;
  // Convert from input to USD, then from USD to target currency
  const amountInUSD = amount * CURRENCIES[from].rateToUSD;
  const targetRateToUSD = CURRENCIES[to].rateToUSD;
  return amountInUSD / targetRateToUSD;
}

export const CATEGORIES: Category[] = [
  // Entradas
  { id: 'cat-salario', name: 'Salário', type: 'entrada', icon: 'Briefcase', color: '#10B981' }, // Verde
  { id: 'cat-negocios', name: 'Negócios', type: 'entrada', icon: 'TrendingUp', color: '#059669' },
  { id: 'cat-freelances', name: 'Freelances', type: 'entrada', icon: 'Laptop', color: '#34D399' },
  { id: 'cat-investimentos', name: 'Investimentos', type: 'entrada', icon: 'PiggyBank', color: '#047857' },
  { id: 'cat-rendimentos-outros', name: 'Outros Rendimentos', type: 'entrada', icon: 'DollarSign', color: '#6EE7B7' },
  
  // Saídas
  { id: 'cat-alimentacao', name: 'Alimentação', type: 'saida', icon: 'ShoppingBag', color: '#EF4444' }, // Vermelho
  { id: 'cat-transporte', name: 'Transporte', type: 'saida', icon: 'Car', color: '#F87171' },
  { id: 'cat-internet', name: 'Internet', type: 'saida', icon: 'Wifi', color: '#DC2626' },
  { id: 'cat-energia', name: 'Energia', type: 'saida', icon: 'Zap', color: '#EF4444' },
  { id: 'cat-agua', name: 'Água', type: 'saida', icon: 'Droplet', color: '#3B82F6' }, // Água (azul-ish but registered as expenses)
  { id: 'cat-educacao', name: 'Educação', type: 'saida', icon: 'BookOpen', color: '#B91C1C' },
  { id: 'cat-saude', name: 'Saúde', type: 'saida', icon: 'HeartPulse', color: '#991B1B' },
  { id: 'cat-lazer', name: 'Lazer', type: 'saida', icon: 'Smile', color: '#F87171' },
  { id: 'cat-compras', name: 'Compras', type: 'saida', icon: 'CreditCard', color: '#FC8181' },
  { id: 'cat-saidas-outros', name: 'Outros', type: 'saida', icon: 'HelpCircle', color: '#7F1D1D' }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    type: 'entrada',
    value: 450000,
    currency: 'KZ',
    date: '2026-06-15',
    category: 'Salário',
    description: 'Salário Base Mensal'
  },
  {
    id: 'tx-2',
    type: 'entrada',
    value: 800,
    currency: 'USD',
    date: '2026-06-18',
    category: 'Freelances',
    description: 'Desenvolvimento de Landing Page'
  },
  {
    id: 'tx-3',
    type: 'saida',
    value: 12000,
    currency: 'KZ',
    date: '2026-06-20',
    category: 'Internet',
    description: 'Mensalidade Zap Fibra'
  },
  {
    id: 'tx-4',
    type: 'saida',
    value: 50,
    currency: 'EUR',
    date: '2026-06-19',
    category: 'Compras',
    description: 'Livros de Finanças'
  },
  {
    id: 'tx-5',
    type: 'saida',
    value: 35000,
    currency: 'KZ',
    date: '2026-06-21',
    category: 'Alimentação',
    description: 'Compras Mensais Supermercado'
  },
  {
    id: 'tx-6',
    type: 'entrada',
    type_alias: 'Negócios', // for identification helper
    value: 120,
    currency: 'GBP',
    date: '2026-06-21',
    category: 'Negócios',
    description: 'Venda de Consultoria'
  },
  {
    id: 'tx-7',
    type: 'saida',
    value: 8000,
    currency: 'KZ',
    date: '2026-06-22',
    category: 'Transporte',
    description: 'Combustível p/ Automóvel'
  }
] as any;

export const INITIAL_PLANNED_EXPENSES: PlannedExpense[] = [
  {
    id: 'plan-1',
    name: 'Internet Zap',
    value: 15000,
    currency: 'KZ',
    date: '2026-07-02',
    category: 'Internet',
    isCompleted: false
  },
  {
    id: 'plan-2',
    name: 'Energia ENDE',
    value: 10000,
    currency: 'KZ',
    date: '2026-07-05',
    category: 'Energia',
    isCompleted: false
  },
  {
    id: 'plan-3',
    name: 'Propinas Escolares',
    value: 50000,
    currency: 'KZ',
    date: '2026-07-10',
    category: 'Educação',
    isCompleted: false
  },
  {
    id: 'plan-4',
    name: 'Estágio AWS Certificação',
    value: 150,
    currency: 'USD',
    date: '2026-07-15',
    category: 'Educação',
    isCompleted: false
  }
];
