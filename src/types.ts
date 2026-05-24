/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type MovementType = 'ingreso' | 'gasto';

export interface Movement {
  id: string;
  type: MovementType;
  amount: number;
  date: string; // YYYY-MM-DD
  category: string;
  description: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  description: string;
}

export type ActiveSection = 'inicio' | 'ingresos' | 'gastos' | 'ahorros' | 'reportes';

export const EXPENSE_CATEGORIES = [
  'comida',
  'transporte',
  'servicios',
  'estudios',
  'entretenimiento',
  'otros'
] as const;

export const INCOME_CATEGORIES = [
  'salario',
  'ventas',
  'trabajos extra',
  'otros'
] as const;

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  totalSaved: number;
  availableBalance: number;
}
