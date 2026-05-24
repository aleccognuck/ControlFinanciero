/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  Wallet 
} from 'lucide-react';
import { FinancialSummary } from '../types';

interface SummaryCardsProps {
  summary: FinancialSummary;
  currencySymbol: string;
}

export default function SummaryCards({ summary, currencySymbol }: SummaryCardsProps) {
  const formatValue = (value: number) => {
    const isNegative = value < 0;
    const rounded = Math.round(Math.abs(value));
    const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return isNegative ? `-${formatted}` : formatted;
  };

  const cards = [
    {
      id: 'summary-balance',
      title: 'Saldo Disponible',
      value: summary.availableBalance,
      icon: Wallet,
      colorClass: 'text-slate-900',
      descriptionBg: 'Inicia agregando ingresos y metas',
      accentColor: 'text-slate-600',
      iconClass: 'text-slate-500'
    },
    {
      id: 'summary-income',
      title: 'Total Ingresos',
      value: summary.totalIncome,
      icon: TrendingUp,
      colorClass: 'text-emerald-600',
      descriptionBg: 'Dinero recaudado de todas las fuentes',
      accentColor: 'text-emerald-600',
      iconClass: 'text-emerald-500'
    },
    {
      id: 'summary-expenses',
      title: 'Total Gastos',
      value: summary.totalExpenses,
      icon: TrendingDown,
      colorClass: 'text-rose-500',
      descriptionBg: 'Salidas y consumos registrados',
      accentColor: 'text-rose-500',
      iconClass: 'text-rose-500'
    },
    {
      id: 'summary-savings',
      title: 'Total Ahorrado',
      value: summary.totalSaved,
      icon: PiggyBank,
      colorClass: 'text-blue-500',
      descriptionBg: 'Asignado a tus metas activas',
      accentColor: 'text-blue-500',
      iconClass: 'text-blue-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => {
        const IconComponent = card.icon;
        const balanceColor = card.id === 'summary-balance'
          ? (card.value > 0 
              ? 'text-slate-900' 
              : card.value < 0 
                ? 'text-rose-600' 
                : 'text-slate-900')
          : card.colorClass;

        return (
          <div
            id={card.id}
            key={card.title}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs hover:shadow-sm transition-all text-left flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className={`text-sm font-medium tracking-tight text-slate-500`}>{card.title}</span>
                <IconComponent className={`w-4.5 h-4.5 ${card.iconClass} opacity-80`} />
              </div>
              <h2 className={`text-3.5xl font-bold tracking-tight leading-none break-all font-sans ${balanceColor}`}>
                <span className="text-xl font-medium text-slate-400 mr-0.5 select-none">{currencySymbol}</span>
                {formatValue(card.value)}
              </h2>
            </div>
            <div className="mt-4 text-xs text-slate-400 border-t border-slate-50 pt-2.5">
              {card.id === 'summary-balance' && card.value === 0
                ? 'Agrega un movimiento para iniciar'
                : card.id === 'summary-savings'
                  ? `Meta de ahorro: ${currencySymbol}${formatValue(card.value)}`
                  : card.descriptionBg}
            </div>
          </div>
        );
      })}
    </div>
  );
}
