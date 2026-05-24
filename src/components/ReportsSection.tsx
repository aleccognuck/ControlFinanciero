/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  PieChart, 
  HelpCircle,
  FileSpreadsheet,
  Layers,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign
} from 'lucide-react';
import { Movement, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../types';

interface ReportsSectionProps {
  movements: Movement[];
  currencySymbol: string;
}

export default function ReportsSection({ movements, currencySymbol }: ReportsSectionProps) {
  const [activeReportTab, setActiveReportTab] = useState<'gastos' | 'ingresos' | 'flujo'>('gastos');

  const formatValue = (value: number) => {
    const isNegative = value < 0;
    const rounded = Math.round(Math.abs(value));
    const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return isNegative ? `-${formatted}` : formatted;
  };

  // Calculation modules
  const totalIncome = movements
    .filter(m => m.type === 'ingreso')
    .reduce((acc, current) => acc + current.amount, 0);

  const totalExpense = movements
    .filter(m => m.type === 'gasto')
    .reduce((acc, current) => acc + current.amount, 0);

  const balanceSum = totalIncome - totalExpense;

  // Group Expenses by Category
  const expenseByCategory = EXPENSE_CATEGORIES.map(cat => {
    const total = movements
      .filter(m => m.type === 'gasto' && m.category === cat)
      .reduce((sum, item) => sum + item.amount, 0);
    const percentage = totalExpense > 0 ? (total / totalExpense) * 100 : 0;
    return { category: cat, total, percentage };
  }).sort((a, b) => b.total - a.total);

  // Group Income by Category
  const incomeByCategory = INCOME_CATEGORIES.map(cat => {
    const total = movements
      .filter(m => m.type === 'ingreso' && m.category === cat)
      .reduce((sum, item) => sum + item.amount, 0);
    const percentage = totalIncome > 0 ? (total / totalIncome) * 100 : 0;
    return { category: cat, total, percentage };
  }).sort((a, b) => b.total - a.total);

  const getCategoryColorHex = (category: string) => {
    switch (category) {
      // Expenses
      case 'comida': return '#f59e0b'; // amber-500
      case 'transporte': return '#0ea5e9'; // sky-500
      case 'servicios': return '#2563eb'; // blue-600
      case 'estudios': return '#7c3aed'; // violet-600
      case 'entretenimiento': return '#db2777'; // pink-600
      case 'otros': return '#64748b'; // slate-500
      // Income
      case 'salario': return '#0d9488'; // teal-600
      case 'ventas': return '#65a30d'; // lime-600
      case 'trabajos extra': return '#0284c7'; // sky-600
      default: return '#94a3b8'; // slate-400
    }
  };

  // Helper values for maximum bar sizing
  const maxExpenseTotal = Math.max(...expenseByCategory.map(item => item.total), 1);
  const maxIncomeTotal = Math.max(...incomeByCategory.map(item => item.total), 1);

  return (
    <div id="reports-main-workspace" className="space-y-6">
      
      {/* Upper Controls and Tab layout */}
      <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5 text-left">
        <div>
          <h2 className="text-md font-bold text-slate-900 flex items-center gap-2">
            📊 Reportes y Analíticas de Capital
          </h2>
          <p className="text-xs text-slate-400 mt-1">Inspecciona gráficamente la proporción de egresos, ingresos y balances de tu cuenta</p>
        </div>

        {/* Triple Switch Controller */}
        <div className="flex bg-slate-50 border border-slate-200 p-1 rounded-xl shrink-0">
          <button
            id="tab-report-gastos"
            onClick={() => setActiveReportTab('gastos')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeReportTab === 'gastos'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
            }`}
          >
            Gastos
          </button>
          <button
            id="tab-report-ingresos"
            onClick={() => setActiveReportTab('ingresos')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeReportTab === 'ingresos'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
            }`}
          >
            Ingresos
          </button>
          <button
            id="tab-report-flujo"
            onClick={() => setActiveReportTab('flujo')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeReportTab === 'flujo'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
            }`}
          >
            Flujo Neto
          </button>
        </div>
      </div>

      {/* Main Grid Workroom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
        
        {/* Left Side: Detail & Graphics */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          
          {/* Subheading dynamically */}
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              {activeReportTab === 'gastos' && '📉 Composición de tus Gastos por Categoría'}
              {activeReportTab === 'ingresos' && '📈 Distribución de tus Ingresos por Categoría'}
              {activeReportTab === 'flujo' && '⚖️ Relación de Entradas vs. Salidas'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {activeReportTab === 'gastos' && 'Lista proporcional de gastos clasificados para identificar fugas de dinero.'}
              {activeReportTab === 'ingresos' && 'Fuentes principales que sustentan tus finanzas personales.'}
              {activeReportTab === 'flujo' && 'Contraste visual de flujos mensuales para evaluar tu salud de ahorro.'}
            </p>
          </div>

          {/* If there are NO movements at all, show empty visual state across all tabs */}
          {movements.length === 0 ? (
            <div id="no-reports-alert" className="p-12 text-center flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-xl bg-slate-50/15">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-slate-300 border border-slate-150 mb-3 font-bold text-sm">
                %
              </div>
              <p className="text-slate-800 font-bold text-xs">Sin información de base disponible</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-normal">
                No hay movimientos registrados para estructurar reportes. Agrega ingresos y gastos en la sección correspondiente.
              </p>
            </div>
          ) : (

            /* Grid display for active chart tabs */
            <div>
              {/* Tab: EXPENSES */}
              {activeReportTab === 'gastos' && (
                <div id="chart-expenses-view" className="space-y-5">
                  {totalExpense === 0 ? (
                    <div className="p-10 text-center bg-slate-50 rounded-xl border border-slate-200">
                      <p className="text-xs font-semibold text-slate-500">Aún no has registrado ningún Gasto. Tu total de salidas es 0.00.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Interactive Category bars */}
                      {expenseByCategory.map((item) => {
                        const barWidth = `${Math.max(3, (item.total / maxExpenseTotal) * 100)}%`;
                        const colorHex = getCategoryColorHex(item.category);

                        return (
                          <div id={`report-row-${item.category}`} key={item.category} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-semibold">
                              <span className="capitalize text-slate-600">{item.category}</span>
                              <span className="font-mono text-slate-800">
                                {currencySymbol}{formatValue(item.total)} 
                                <span className="text-slate-400 font-bold ml-1.5 text-[10px]">({item.percentage.toFixed(1)}%)</span>
                              </span>
                            </div>
                            
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                              <div 
                                className="h-full rounded-full transition-all duration-500"
                                style={{ 
                                  backgroundColor: colorHex,
                                  width: barWidth 
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Tab: INCOMES */}
              {activeReportTab === 'ingresos' && (
                <div id="chart-income-view" className="space-y-5">
                  {totalIncome === 0 ? (
                    <div className="p-10 text-center bg-slate-50 rounded-xl border border-slate-200">
                      <p className="text-xs font-semibold text-slate-500">Aún no has registrado ningún Ingreso. Tu total de entradas es 0.00.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Interactive category bar chart */}
                      {incomeByCategory.map((item) => {
                        const barWidth = `${Math.max(3, (item.total / maxIncomeTotal) * 100)}%`;
                        const colorHex = getCategoryColorHex(item.category);

                        return (
                          <div id={`report-row-${item.category}`} key={item.category} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-semibold">
                              <span className="capitalize text-slate-600">{item.category}</span>
                              <span className="font-mono text-slate-800">
                                {currencySymbol}{formatValue(item.total)} 
                                <span className="text-slate-400 font-bold ml-1.5 text-[10px]">({item.percentage.toFixed(1)}%)</span>
                              </span>
                            </div>
                            
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                              <div 
                                className="h-full rounded-full transition-all duration-500"
                                style={{ 
                                  backgroundColor: colorHex,
                                  width: barWidth 
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Tab: FLOW (INCOME vs EXPENSES COMPARISON CHART) */}
              {activeReportTab === 'flujo' && (
                <div id="chart-flow-view" className="space-y-6">
                  {/* Clean SVG visual block representing flow contrast */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-center items-center">
                    
                    {/* SVG Graphic */}
                    <div className="w-full max-w-sm h-48 flex items-end justify-center gap-16 py-4 px-8 border-b border-slate-200 select-none">
                      
                      {/* Bar 1: Total Incomes */}
                      <div className="flex flex-col items-center gap-2 group cursor-default">
                        <span className="text-[10px] font-bold text-emerald-600 font-mono">
                          {currencySymbol}{formatValue(totalIncome)}
                        </span>
                        <div 
                          className="w-14 bg-teal-600 rounded-t-lg transition-all duration-500 hover:brightness-105"
                          style={{ 
                            height: totalIncome === 0 && totalExpense === 0 
                              ? '4px' 
                              : `${Math.max(4, (totalIncome / Math.max(totalIncome, totalExpense)) * 120)}px` 
                          }}
                        />
                        <span className="text-xs font-bold text-slate-500">Ingresos</span>
                      </div>

                      {/* Bar 2: Total Expenses */}
                      <div className="flex flex-col items-center gap-1.5 group cursor-default">
                        <span className="text-[10px] font-bold text-rose-600 font-mono">
                          {currencySymbol}{formatValue(totalExpense)}
                        </span>
                        <div 
                          className="w-14 bg-rose-500 rounded-t-lg transition-all duration-500 hover:brightness-105"
                          style={{ 
                            height: totalIncome === 0 && totalExpense === 0 
                              ? '4px' 
                              : `${Math.max(4, (totalExpense / Math.max(totalIncome, totalExpense)) * 120)}px` 
                          }}
                        />
                        <span className="text-xs font-bold text-slate-500">Gastos</span>
                      </div>

                    </div>

                    {/* Brief analysis status */}
                    <div className="mt-4 text-center w-full">
                      {balanceSum > 0 ? (
                        <p className="text-xs text-emerald-800 font-bold bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-lg">
                          🎉 ¡Excelente! Estás gastando menos de lo que ganas. Conservas un saldo positivo de {currencySymbol}{formatValue(balanceSum)}.
                        </p>
                      ) : balanceSum < 0 ? (
                        <p className="text-xs text-rose-800 font-bold bg-rose-50 border border-rose-100 px-4 py-2 rounded-lg">
                          ⚠️ Tu nivel de egresos ha superado tus ingresos registrados por {currencySymbol}{formatValue(Math.abs(balanceSum))}. Sugerimos revisar prioridades.
                        </p>
                      ) : (
                        <p className="text-xs text-slate-600 font-bold bg-slate-100 border border-slate-200 px-4 py-2 rounded-lg">
                          ⚖️ El balance está en equilibrio exacto (0.00). Todo tu dinero registrado ha sido compensado.
                        </p>
                      )}
                    </div>

                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Side: Analytical Summary info */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Card Summary Percentages widget */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs text-left">
            <span className="text-[10px] font-extrabold text-teal-600 uppercase tracking-wider block mb-1">Índice Clave</span>
            <h4 className="text-sm font-bold text-slate-800">Eficiencia de Ahorro</h4>
            
            <div className="mt-4 mb-4 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-2xl font-bold font-mono text-slate-800 tracking-tight">
                  {totalIncome > 0 ? Math.round((balanceSum / totalIncome) * 100) : 0}%
                </span>
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Retenido del Ingreso</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <BarChart3 className="w-5 h-5 text-teal-600" />
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 leading-normal">
              Representa qué porcentaje de tus entradas queda libre de gastos. Conservar arriba del <strong>20%</strong> es un excelente de hábito.
            </div>
          </div>

          {/* Quick Distribution Summary List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs text-left space-y-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resumen del Libro Contable</h4>
            
            <div className="space-y-2.5 font-semibold text-xs text-slate-700">
              
              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> Total Entradas
                </span>
                <span className="font-mono text-emerald-600 font-bold">+{currencySymbol}{formatValue(totalIncome)}</span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-rose-500" /> Total Salidas
                </span>
                <span className="font-mono text-rose-600 font-bold">-{currencySymbol}{formatValue(totalExpense)}</span>
              </div>

              <div className="border-t border-dashed border-slate-200 pt-3 flex items-center justify-between px-2">
                <span className="text-slate-800 font-bold">Saldo Generado</span>
                <span className={`font-mono font-bold text-sm ${balanceSum >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {balanceSum >= 0 ? '+' : ''}{currencySymbol}{formatValue(balanceSum)}
                </span>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
