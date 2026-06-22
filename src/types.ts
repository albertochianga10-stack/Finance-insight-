/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CurrencyType = 'KZ' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyConfig {
  code: CurrencyType;
  symbol: string;
  name: string;
  rateToUSD: number; // For conversions
  flagUrl: string;
}

export interface Transaction {
  id: string;
  type: 'entrada' | 'saida';
  value: number;
  currency: CurrencyType;
  date: string;
  category: string;
  description: string;
}

export interface PlannedExpense {
  id: string;
  name: string;
  value: number;
  currency: CurrencyType;
  date: string;
  category: string;
  isCompleted?: boolean;
}

export interface Category {
  id: string;
  name: string;
  type: 'entrada' | 'saida';
  icon: string;
  color: string;
}

export interface UserState {
  transactions: Transaction[];
  plannedExpenses: PlannedExpense[];
  baseCurrency: CurrencyType;
  theme: 'light' | 'dark';
}
