/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  Wallet,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingUp as IncomeIcon,
  TrendingDown as ExpenseIcon,
  Search,
  Tag,
  SlidersHorizontal,
  Trash2,
  Edit2,
  PieChart,
  Home,
  List,
  MoreHorizontal,
  PlusCircle,
  Sparkles,
  Info,
  CalendarDays,
  X,
  Check,
  Award
} from 'lucide-react';
import { 
  Movement, 
  SavingsGoal, 
  EXPENSE_CATEGORIES, 
  INCOME_CATEGORIES 
} from './types';

export default function App() {
  // Mobile active tab logic
  // 'inicio' | 'transacciones' | 'agregar' | 'estadisticas' | 'mas'
  const [activeTab, setActiveTab] = useState<'inicio' | 'transacciones' | 'estadisticas' | 'mas'>('inicio');

  // Month navigation: starts at May 2026 as per workspace meta, or today's local date
  const [currentMonth, setCurrentMonth] = useState<number>(() => {
    // 2026-05-24 is system date, so May is 4 (0-indexed)
    return 4; 
  });
  const [currentYear, setCurrentYear] = useState<number>(2026);

  // Movements state (empty by default, zero preloaded items)
  const [movements, setMovements] = useState<Movement[]>(() => {
    const saved = localStorage.getItem('colones_capital_movements');
    return saved ? JSON.parse(saved) : [];
  });

  // Savings metas state (empty by default, zero preloaded items)
  const [goals, setGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem('colones_capital_goals');
    return saved ? JSON.parse(saved) : [];
  });

  // Form overlays
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addFormType, setAddFormType] = useState<'ingreso' | 'gasto' | 'meta'>('gasto');
  const [editingMovement, setEditingMovement] = useState<Movement | null>(null);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);

  // Form input fields states
  const [formAmount, setFormAmount] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formError, setFormError] = useState('');

  // Saving goals dynamic adjustment overlays
  const [adjustGoalId, setAdjustGoalId] = useState<string | null>(null);
  const [adjustGoalAmount, setAdjustGoalAmount] = useState('');
  const [adjustGoalType, setAdjustGoalType] = useState<'depositar' | 'retirar'>('depositar');
  const [adjustError, setAdjustError] = useState('');

  // Confirmation state for deleting a movement
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('colones_capital_movements', JSON.stringify(movements));
  }, [movements]);

  useEffect(() => {
    localStorage.setItem('colones_capital_goals', JSON.stringify(goals));
  }, [goals]);

  // Months array for navigation
  const MONTHS = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Helper selectors for transaction filters
  const [txSearchTerm, setTxSearchTerm] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState<'todos' | 'ingreso' | 'gasto'>('todos');
  const [txCategoryFilter, setTxCategoryFilter] = useState('todas');

  // Month navigation handlers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  // Costa Rican Colones visual formatter: e.g. ₡150.000,00
  const formatColones = (value: number): string => {
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    const parts = absValue.toFixed(2).split('.');
    const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const decimalPart = parts[1];
    const formatted = `₡${integerPart},${decimalPart}`;
    return isNegative ? `-${formatted}` : formatted;
  };

  // Filter movements belonging strictly to the selected Month and Year
  const getMovementsForCurrentMonth = () => {
    return movements.filter(m => {
      if (!m.date) return false;
      const [yStr, mStr] = m.date.split('-');
      const mYear = parseInt(yStr, 10);
      const mMonth = parseInt(mStr, 10) - 1; // 0-indexed
      return mYear === currentYear && mMonth === currentMonth;
    });
  };

  const monthlyMovements = getMovementsForCurrentMonth();

  // Life totals calculations (for available balances)
  const totalIncomeAllTime = movements
    .filter(m => m.type === 'ingreso')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpenseAllTime = movements
    .filter(m => m.type === 'gasto')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalAllocatedSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);

  // Available balance computed as: All incomes - All expenses - All currently stored savings goals
  const availableBalanceGlobal = totalIncomeAllTime - totalExpenseAllTime - totalAllocatedSaved;

  // Selected Month totals calculations
  const monthlyIncome = monthlyMovements
    .filter(m => m.type === 'ingreso')
    .reduce((sum, item) => sum + item.amount, 0);

  const monthlyExpense = monthlyMovements
    .filter(m => m.type === 'gasto')
    .reduce((sum, item) => sum + item.amount, 0);

  const monthlyBalance = monthlyIncome - monthlyExpense;

  // Category Icon Mapper
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'comida': return '🍔';
      case 'transporte': return '🚙';
      case 'servicios': return '💡';
      case 'estudios': return '🎓';
      case 'entretenimiento': return '🍿';
      case 'salario': return '💼';
      case 'ventas': return '🛍️';
      case 'trabajos extra': return '⚡';
      default: return '🏷️';
    }
  };

  // Form Submit Handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const parsedAmount = parseFloat(formAmount);
    if (!formAmount || isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('El monto debe ser un número mayor a cero.');
      return;
    }

    if (!formDate) {
      setFormError('Por favor seleccione una fecha válida.');
      return;
    }

    if (addFormType !== 'meta' && !formCategory) {
      setFormError('Por favor seleccione una categoría.');
      return;
    }

    if (addFormType === 'meta') {
      // Adding/Editing active savings goal
      if (editingGoal) {
        setGoals(prev => prev.map(g => g.id === editingGoal.id ? {
          ...g,
          name: formDescription.trim() || 'Meta sin nombre',
          targetAmount: parsedAmount,
          deadline: formDate,
          description: formDescription.trim() || 'Meta de ahorro registrada'
        } : g));
      } else {
        const newGoal: SavingsGoal = {
          id: `goal-${Date.now()}`,
          name: formDescription.trim() || 'Nueva Meta',
          targetAmount: parsedAmount,
          currentAmount: 0,
          deadline: formDate,
          description: formDescription.trim() || 'Meta de ahorro registrada'
        };
        setGoals(prev => [...prev, newGoal]);
      }
    } else {
      // Adding/Editing physical movement
      if (editingMovement) {
        setMovements(prev => prev.map(m => m.id === editingMovement.id ? {
          ...m,
          type: addFormType as 'ingreso' | 'gasto',
          amount: parsedAmount,
          date: formDate,
          category: formCategory,
          description: formDescription.trim() || 'Sin descripción'
        } : m));
      } else {
        const newMovement: Movement = {
          id: `mov-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          type: addFormType as 'ingreso' | 'gasto',
          amount: parsedAmount,
          date: formDate,
          category: formCategory,
          description: formDescription.trim() || 'Sin descripción'
        };
        setMovements(prev => [newMovement, ...prev]);
        
        // Auto-navigate back to current system month of transaction if needed
        const [y, m] = formDate.split('-');
        setCurrentYear(parseInt(y, 10));
        setCurrentMonth(parseInt(m, 10) - 1);
      }
    }

    // Reset fields and close modal
    setIsAddOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormAmount('');
    setFormCategory('');
    setFormDescription('');
    setEditingMovement(null);
    setEditingGoal(null);
    setFormError('');
    // Default today's date
    const today = new Date();
    setFormDate(today.toISOString().split('T')[0]);
  };

  // Open Add Overlay with pre-determined type
  const openAddOverlay = (type: 'ingreso' | 'gasto' | 'meta', editUnit?: any) => {
    resetForm();
    setAddFormType(type);
    
    if (editUnit) {
      if (type === 'meta') {
        const goal = editUnit as SavingsGoal;
        setEditingGoal(goal);
        setFormAmount(goal.targetAmount.toString());
        setFormDate(goal.deadline);
        setFormDescription(goal.name);
      } else {
        const mov = editUnit as Movement;
        setEditingMovement(mov);
        setFormAmount(mov.amount.toString());
        setFormDate(mov.date);
        setFormCategory(mov.category);
        setFormDescription(mov.description);
      }
    } else {
      // Prefill date with selected year/month if adding new to prevent slipping out of list
      const paddedMonth = String(currentMonth + 1).padStart(2, '0');
      const today = new Date();
      const paddedDay = today.getFullYear() === currentYear && today.getMonth() === currentMonth 
        ? String(today.getDate()).padStart(2, '0') 
        : '01';
      setFormDate(`${currentYear}-${paddedMonth}-${paddedDay}`);
    }
    
    setIsAddOpen(true);
  };

  // Deletions
  const eliminarMovimiento = (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmarEliminarMovimiento = () => {
    if (deleteConfirmId) {
      setMovements(prev => prev.filter(m => m.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    }
  };

  const handleDeleteGoal = (id: string) => {
    if (window.confirm('¿Desea eliminar esta meta de ahorro permanente?')) {
      setGoals(prev => prev.filter(g => g.id !== id));
    }
  };

  // Goal dynamic allocation (depositos o retiros)
  const handleAdjustGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdjustError('');
    
    const parsedAmount = parseFloat(adjustGoalAmount);
    if (!adjustGoalAmount || isNaN(parsedAmount) || parsedAmount <= 0) {
      setAdjustError('Monto inválido.');
      return;
    }

    const currentGoal = goals.find(g => g.id === adjustGoalId);
    if (!currentGoal) return;

    if (adjustGoalType === 'depositar') {
      // Limit to global available balance to prevent overdrafting actual money
      if (parsedAmount > availableBalanceGlobal) {
        setAdjustError(`Saldo disponible insuficiente (${formatColones(availableBalanceGlobal)})`);
        return;
      }
      setGoals(prev => prev.map(g => g.id === adjustGoalId ? {
        ...g,
        currentAmount: g.currentAmount + parsedAmount
      } : g));
    } else {
      // Withdraw cannot exceed currently stored goal funds
      if (parsedAmount > currentGoal.currentAmount) {
        setAdjustError('La meta no tiene fondos acumulados suficientes.');
        return;
      }
      setGoals(prev => prev.map(g => g.id === adjustGoalId ? {
        ...g,
        currentAmount: g.currentAmount - parsedAmount
      } : g));
    }

    // Reset and close
    setAdjustGoalId(null);
    setAdjustGoalAmount('');
    setAdjustError('');
  };

  // Dynamic values for Category Distribution Reports
  const getExpensesByCategory = () => {
    const reportList: { category: string; total: number; percentage: number }[] = [];
    const grouped: { [key: string]: number } = {};
    
    monthlyMovements.filter(m => m.type === 'gasto').forEach(item => {
      grouped[item.category] = (grouped[item.category] || 0) + item.amount;
    });

    Object.keys(grouped).forEach(cat => {
      const tot = grouped[cat];
      const pct = monthlyExpense > 0 ? (tot / monthlyExpense) * 100 : 0;
      reportList.push({ category: cat, total: tot, percentage: pct });
    });

    return reportList.sort((a, b) => b.total - a.total);
  };

  const getIncomesByCategory = () => {
    const reportList: { category: string; total: number; percentage: number }[] = [];
    const grouped: { [key: string]: number } = {};

    monthlyMovements.filter(m => m.type === 'ingreso').forEach(item => {
      grouped[item.category] = (grouped[item.category] || 0) + item.amount;
    });

    Object.keys(grouped).forEach(cat => {
      const tot = grouped[cat];
      const pct = monthlyIncome > 0 ? (tot / monthlyIncome) * 100 : 0;
      reportList.push({ category: cat, total: tot, percentage: pct });
    });

    return reportList.sort((a, b) => b.total - a.total);
  };

  return (
    <div id="device-screen-wrapper" className="min-h-screen bg-[#05070c] md:bg-radial md:from-[#0d1527] md:to-[#04060b] flex items-center justify-center py-0 md:py-8 px-0 sm:px-4 antialiased font-sans">
      
      {/* Visual Device Frame Wrapper on Desktop, full screen on Mobile */}
      <div 
        id="phone-frame-mockup" 
        className="w-full max-w-md bg-[#090d16] md:min-h-[820px] md:h-[90vh] md:rounded-[44px] md:border-[10px] md:border-[#1c2333] md:shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col relative overflow-hidden text-slate-100"
      >
        
        {/* Device camera cutout lens accent for supreme immersion on desktop */}
        <div className="hidden md:flex absolute top-0 left-1/2 -translate-x-1/2 h-5.5 w-36 bg-[#1c2333] rounded-b-2xl z-50 items-center justify-center">
          <div className="w-10 h-1 bg-[#2e374d] rounded-full mr-2"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-[#121722] border border-[#2e374d]"></div>
        </div>

        {/* Dynamic Month Selector Bar (Sticky Top Header) */}
        <header className="pt-6 md:pt-8 pb-4 px-5 bg-gradient-to-b from-[#0e1628] to-[#090d16] border-b border-slate-800/80 flex flex-col gap-3 relative select-none">
          <div className="flex items-center justify-between">
            <div className="text-left">
              <span className="text-[10px] font-extrabold tracking-widest text-teal-400 uppercase">Mi Libro de Finanzas</span>
              <h1 className="text-lg font-extrabold text-white flex items-center gap-1.5 mt-0.5">
                🇨🇷 Mi Capital
              </h1>
            </div>
            
            {/* Minimal calendar info display */}
            <div className="flex items-center gap-1 bg-[#121929] border border-slate-700/50 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold text-slate-300">
              <CalendarDays className="w-3 h-3 text-teal-400" />
              <span>{Math.max(0, monthlyMovements.length)} TX</span>
            </div>
          </div>

          {/* Month Stepper Widget */}
          <div className="flex items-center justify-between bg-[#11192b]/95 border border-slate-800/90 rounded-2xl p-1.5 mt-1">
            <button 
              id="stepper-month-prev"
              onClick={handlePrevMonth}
              className="p-2 bg-[#17223b] hover:bg-[#1f2d4e] active:scale-95 text-slate-200 hover:text-white rounded-xl transition-all cursor-pointer"
              title="Mes Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-center">
              <span className="text-xs font-bold text-white tracking-wide uppercase px-2 font-mono">
                {MONTHS[currentMonth]} {currentYear}
              </span>
            </div>
            <button 
              id="stepper-month-next"
              onClick={handleNextMonth}
              className="p-2 bg-[#17223b] hover:bg-[#1f2d4e] active:scale-95 text-slate-200 hover:text-white rounded-xl transition-all cursor-pointer"
              title="Mes Siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* MAIN VIEWPANE CONTENT AREA (Scrollable, bottom space left for mobile tab-bar) */}
        <div id="phone-scrollable-content" className="flex-1 overflow-y-auto px-4.5 py-5 space-y-5 pb-32">
          
          {/* TAB 1: INICIO (OVERVIEW) */}
          {activeTab === 'inicio' && (
            <div className="space-y-5 animate-fade-in text-left">
              
              {/* Dynamic Empty State Warning - Strictly zero sample data triggered */}
              {movements.length === 0 && goals.length === 0 && (
                <div id="obsidian-zero-state" className="p-5.5 rounded-3xl bg-slate-900/60 border border-teal-500/10 text-center space-y-3 shadow-lg relative overflow-hidden backdrop-blur-md">
                  <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/5 to-transparent pointer-events-none" />
                  <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center mx-auto text-xl">
                    👋
                  </div>
                  <div className="space-y-1.5 ml-0 text-center">
                    <h3 className="text-xs font-bold text-teal-300">¡Tu libro contable está vacío!</h3>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Esta aplicación arranca con registros locales en cero. Agrega tus primeros movimientos manuales de ingresos, egresos y ahorros.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button 
                      onClick={() => openAddOverlay('ingreso')}
                      className="py-2.5 bg-teal-600/95 hover:bg-teal-500 text-white rounded-xl text-[10px] font-extrabold transition-all outline-none"
                    >
                      + INGRESO
                    </button>
                    <button 
                      onClick={() => openAddOverlay('gasto')}
                      className="py-2.5 bg-[#171f35] hover:bg-[#202b48] text-slate-200 rounded-xl text-[10px] font-extrabold border border-slate-800 transition-all outline-none"
                    >
                      + GASTO
                    </button>
                  </div>
                </div>
              )}

              {/* Global Total Balance (Hero Card) */}
              <div className="rounded-3xl bg-gradient-to-br from-[#121b2d] via-[#0d1424] to-[#0a0f1c] p-5.5 border border-slate-800/80 shadow-md relative overflow-hidden flex flex-col justify-between">
                <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />
                
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Saldo total disponible</span>
                  </div>
                  <h2 className="text-2xl font-black font-mono tracking-tight text-white select-all break-all overflow-hidden mt-1.5">
                    {formatColones(availableBalanceGlobal)}
                  </h2>
                  <p className="text-[10px] text-slate-405 leading-normal max-w-sm">
                    Ingresos menos egresos acumulados y reservas asignadas a metas activas.
                  </p>
                </div>
              </div>

              {/* Monthly Income and Expenses Comparison block */}
              <div className="grid grid-cols-2 gap-3.5">
                
                {/* Greens: monthly incomes card */}
                <div className="p-4 rounded-2xl bg-[#091515] border border-emerald-500/10 text-left relative flex flex-col justify-between min-h-[96px]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[9px] font-extrabold text-emerald-400 uppercase tracking-wider">Ingresos del mes</span>
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold font-mono tracking-tight text-white truncate">{formatColones(monthlyIncome)}</p>
                    <span className="text-[10px] text-slate-400 block truncate">Logradas de {MONTHS[currentMonth]}</span>
                  </div>
                </div>

                {/* Reds: monthly expenses card */}
                <div className="p-4 rounded-2xl bg-[#180a0e] border border-rose-500/10 text-left relative flex flex-col justify-between min-h-[96px]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[9px] font-extrabold text-rose-400 uppercase tracking-wider">Gastos del mes</span>
                    <TrendingDown className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold font-mono tracking-tight text-white truncate">{formatColones(monthlyExpense)}</p>
                    <span className="text-[10px] text-slate-400 block truncate">Salidas del mes</span>
                  </div>
                </div>

              </div>

              {/* Simple Dynamic Monthly Graph card */}
              <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800/80 text-left space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Gráfico mensual simple</h4>
                  <span className="text-[10px] font-bold text-[#f59e0b] px-2 py-0.5 rounded bg-amber-500/10 ml-1">
                    Balance: {formatColones(monthlyBalance)}
                  </span>
                </div>

                {monthlyMovements.length === 0 ? (
                  <div className="py-6.5 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-2 border border-dashed border-slate-800 rounded-xl">
                    <span>Sin registros contables en {MONTHS[currentMonth]}</span>
                  </div>
                ) : (
                  <div className="space-y-4 pt-1">
                    <div className="h-6 w-full rounded-lg bg-slate-950 overflow-hidden flex relative select-none">
                      {monthlyIncome === 0 && monthlyExpense === 0 ? (
                        <div className="w-full bg-slate-800 h-full text-center text-[9px] flex items-center justify-center text-slate-400">Sin datos</div>
                      ) : (
                        <>
                          <div 
                            className="bg-emerald-500 h-full transition-all duration-300"
                            style={{ width: `${monthlyIncome > 0 ? (monthlyIncome / (monthlyIncome + monthlyExpense)) * 100 : 0}%` }}
                            title="Ingresos"
                          />
                          <div 
                            className="bg-rose-500 h-full transition-all duration-300"
                            style={{ width: `${monthlyExpense > 0 ? (monthlyExpense / (monthlyIncome + monthlyExpense)) * 100 : 0}%` }}
                            title="Gastos"
                          />
                        </>
                      )}
                    </div>
                    
                    {/* Visual Indicator Labels */}
                    <div className="grid grid-cols-2 text-[10px] font-mono text-slate-300 border-t border-slate-800/50 pt-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block shrink-0" />
                        <span>Entradas: <strong>{monthlyIncome > 0 ? Math.round((monthlyIncome / (monthlyIncome + monthlyExpense)) * 100) : 0}%</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5 justify-end">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 block shrink-0" />
                        <span>Salidas: <strong>{monthlyExpense > 0 ? Math.round((monthlyExpense / (monthlyIncome + monthlyExpense)) * 100) : 0}%</strong></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Recent Transactions List Header */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Movimientos de este mes</h3>
                  {monthlyMovements.length > 5 && (
                    <button 
                      onClick={() => setActiveTab('transacciones')}
                      className="text-[10px] font-extrabold text-teal-400 hover:text-teal-300 transition-all outline-none"
                    >
                      VER TODOS
                    </button>
                  )}
                </div>

                {monthlyMovements.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs bg-slate-900/20 border border-dashed border-slate-800/80 rounded-2xl flex flex-col items-center justify-center gap-1">
                    <Info className="w-4 h-4 text-slate-650" />
                    <span>No hay transacciones registradas para este mes</span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {monthlyMovements.slice(0, 5).map((item) => (
                      <div 
                        id={`tx-recent-${item.id}`} 
                        key={item.id} 
                        className="p-3.5 bg-slate-900/60 hover:bg-[#121929] border border-slate-800/60 rounded-2xl flex items-center justify-between transition-all"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="text-lg leading-none shrink-0" title={item.category}>
                            {getCategoryIcon(item.category)}
                          </span>
                          <div className="text-left min-w-0">
                            <h4 className="text-xs font-bold text-white truncate" title={item.description}>{item.description}</h4>
                            <span className="text-[9px] text-slate-400 font-mono items-center gap-1.5 flex mt-0.5">
                              <span className="uppercase text-slate-500 font-semibold">{item.category}</span>
                              <span>•</span>
                              <span>{item.date}</span>
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-2">
                          <p className={`text-xs font-bold font-mono ${item.type === 'ingreso' ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {item.type === 'ingreso' ? '+' : '-'}{formatColones(item.amount)}
                          </p>
                          <div className="flex items-center justify-end gap-2 mt-1">
                            <button 
                              onClick={() => openAddOverlay(item.type, item)}
                              className="p-1 hover:text-white text-slate-500 transition-colors cursor-pointer"
                              title="Editar"
                            >
                              <Edit2 className="w-2.5 h-2.5" />
                            </button>
                            <button 
                              onClick={() => eliminarMovimiento(item.id)}
                              className="p-1 hover:text-rose-400 text-slate-500 transition-colors cursor-pointer"
                              title="Eliminar"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: TRANSACCIONES (DETAILED FILTERABLE HISTORY) */}
          {activeTab === 'transacciones' && (
            <div className="space-y-4 animate-fade-in text-left">
              <div className="flex items-center justify-between mb-1.5">
                <h2 className="text-xs font-bold text-white uppercase tracking-wider">Historial de Transacciones</h2>
                <span className="text-[10px] font-mono bg-slate-900 text-teal-400 px-2.5 py-1 rounded-full border border-slate-800">
                  Total listado: {movements.length}
                </span>
              </div>

              {/* Search & Filter bar widget */}
              <div className="p-3.5 bg-slate-900/60 border border-slate-800/80 rounded-2xl space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-3.5 h-3.5" />
                  <input 
                    type="text" 
                    placeholder="Buscador..."
                    value={txSearchTerm}
                    onChange={(e) => setTxSearchTerm(e.target.value)}
                    className="w-full py-1.5 pl-8 pr-3 text-[11px] bg-slate-950 border border-slate-800 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:border-teal-500 transition-all font-sans"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {/* Select Type */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-500 uppercase">Tipo</span>
                    <select
                      value={txTypeFilter}
                      onChange={(e) => {
                        setTxTypeFilter(e.target.value as 'todos' | 'ingreso' | 'gasto');
                        setTxCategoryFilter('todas');
                      }}
                      className="w-full p-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-[10px] focus:outline-none focus:border-teal-500 cursor-pointer"
                    >
                      <option value="todos">Todos los tipos</option>
                      <option value="ingreso">🟢 Ingresos</option>
                      <option value="gasto">🔴 Gastos</option>
                    </select>
                  </div>

                  {/* Select Category */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-500 uppercase">Categoría</span>
                    <select
                      value={txCategoryFilter}
                      onChange={(e) => setTxCategoryFilter(e.target.value)}
                      className="w-full p-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-[10px] focus:outline-none focus:border-teal-500 cursor-pointer"
                    >
                      <option value="todas">Todas</option>
                      {txTypeFilter === 'todos' ? (
                        [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map(c => (
                          <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                        ))
                      ) : (
                        txTypeFilter === 'ingreso' ? (
                          INCOME_CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)
                        ) : (
                          EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div className="text-right pt-0.5">
                  <button 
                    onClick={() => {
                      setTxSearchTerm('');
                      setTxTypeFilter('todos');
                      setTxCategoryFilter('todas');
                    }}
                    className="text-[9px] font-semibold text-slate-400 hover:text-white transition-colors outline-none cursor-pointer"
                  >
                    Resetear Filtros
                  </button>
                </div>
              </div>

              {/* Transactions List */}
              {(() => {
                const filtered = movements.filter(m => {
                  const matchSearch = m.description.toLowerCase().includes(txSearchTerm.toLowerCase()) || 
                                     m.category.toLowerCase().includes(txSearchTerm.toLowerCase());
                  const matchType = txTypeFilter === 'todos' || m.type === txTypeFilter;
                  const matchCategory = txCategoryFilter === 'todas' || m.category === txCategoryFilter;
                  return matchSearch && matchType && matchCategory;
                });

                if (filtered.length === 0) {
                  return (
                    <div className="p-12 text-center text-slate-500 text-xs bg-slate-900/10 border border-dashed border-slate-800 rounded-3xl">
                      <span>No se encontraron movimientos registrados</span>
                    </div>
                  );
                }

                return (
                  <div className="space-y-2">
                    {filtered.map(item => (
                      <div 
                        id={`history-tx-card-${item.id}`} 
                        key={item.id} 
                        className="p-3.5 bg-slate-905 border border-slate-800/80 rounded-2xl flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="text-lg shrink-0">
                            {getCategoryIcon(item.category)}
                          </span>
                          <div className="text-left min-w-0">
                            <h4 className="text-xs font-bold text-white truncate" title={item.description}>{item.description}</h4>
                            <p className="text-[9px] text-slate-400 font-mono uppercase mt-0.5">{item.category} • {item.date}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-2">
                          <p className={`text-xs font-bold font-mono ${item.type === 'ingreso' ? 'text-emerald-450' : 'text-rose-450'}`}>
                            {item.type === 'ingreso' ? '+' : '-'}{formatColones(item.amount)}
                          </p>
                          <div className="flex items-center justify-end gap-2.5 mt-1">
                            <button 
                              onClick={() => openAddOverlay(item.type, item)}
                              className="text-[10px] text-slate-500 hover:text-white transition-colors cursor-pointer"
                              title="Editar"
                            >
                              Editar
                            </button>
                            <span className="text-slate-700 text-[10px] select-none">|</span>
                            <button 
                              onClick={() => eliminarMovimiento(item.id)}
                              className="text-[10px] text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Eliminar"
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}

            </div>
          )}

          {/* TAB 3: ESTADISTICAS (REPORTS & ANALYSIS) */}
          {activeTab === 'estadisticas' && (
            <div className="space-y-5 animate-fade-in text-left">
              <h2 className="text-xs font-bold text-white uppercase tracking-wider mb-1.5">Estadísticas & Reportes</h2>

              {/* Total book stats summarized */}
              <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl space-y-3.5">
                <span className="text-[9px] font-extrabold text-teal-400 uppercase tracking-widest block">Eficiencia de Capital</span>
                
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <span className="text-lg font-black text-white font-mono">
                      {monthlyIncome > 0 ? Math.round((monthlyBalance / monthlyIncome) * 100) : 0}%
                    </span>
                    <span className="block text-[9px] text-slate-450 uppercase">Tasa de retención</span>
                  </div>
                  <div className="p-3 bg-slate-950/80 border border-slate-800/80 rounded-xl">
                    <Award className="w-5 h-5 text-teal-400" />
                  </div>
                </div>

                <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl text-[10px] text-slate-400 leading-normal">
                  Refleja qué porcentaje del ingreso de este mes ha quedado libre de egresos. Mantener arriba del <strong>20%</strong> es el estándar ideal.
                </div>
              </div>

              {/* Dynamic Categories expense breakdown list */}
              <div className="p-4 bg-slate-900/60 border border-slate-800/60 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Gastos por Categoría</h4>

                {monthlyExpense === 0 ? (
                  <div className="py-6 text-center text-slate-550 text-xs font-semibold">
                     Aún no tienes gastos para este mes.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {getExpensesByCategory().map(item => (
                      <div id={`stats-expense-${item.category}`} key={item.category} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                          <span className="capitalize flex items-center gap-1.5">
                            <span>{getCategoryIcon(item.category)}</span>
                            <span>{item.category}</span>
                          </span>
                          <span className="font-mono text-white">
                            {formatColones(item.total)} 
                            <span className="text-slate-500 text-[9px] font-bold ml-1.5">({item.percentage.toFixed(1)}%)</span>
                          </span>
                        </div>
                        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-rose-500 h-full rounded-full"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dynamic Categories incomes breakdown list */}
              <div className="p-4 bg-slate-900/60 border border-slate-800/60 rounded-2xl space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Ingresos por Categoría</h4>

                {monthlyIncome === 0 ? (
                  <div className="py-6 text-center text-slate-550 text-xs font-semibold">
                     Aún no tienes ingresos para este mes.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {getIncomesByCategory().map(item => (
                      <div id={`stats-income-${item.category}`} key={item.category} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                          <span className="capitalize flex items-center gap-1.5">
                            <span>{getCategoryIcon(item.category)}</span>
                            <span>{item.category}</span>
                          </span>
                          <span className="font-mono text-white">
                            {formatColones(item.total)} 
                            <span className="text-slate-500 text-[9px] font-bold ml-1.5">({item.percentage.toFixed(1)}%)</span>
                          </span>
                        </div>
                        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-500 h-full rounded-full"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 4: METAS / AHORROS (SAVINGS METAS SECTION) */}
          {activeTab === 'mas' && (
            <div className="space-y-4 animate-fade-in text-left">
              <div className="flex items-center justify-between mb-1.5">
                <h2 className="text-xs font-bold text-white uppercase tracking-wider">Metas de Ahorro</h2>
                <button 
                  onClick={() => openAddOverlay('meta')}
                  className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-[10px] font-extrabold outline-none cursor-pointer"
                >
                  NUEVA META
                </button>
              </div>

              {/* Global Saved Reserves indicator */}
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-slate-450 uppercase block mb-0.5">Reservado para metas</span>
                  <p className="text-md font-extrabold font-mono text-teal-400">{formatColones(totalAllocatedSaved)}</p>
                </div>
                <PiggyBank className="w-7 h-7 text-teal-400 opacity-80" />
              </div>

              {/* Lit of Goals */}
              {goals.length === 0 ? (
                <div className="p-10 text-center text-slate-500 text-xs bg-slate-900/10 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-1">
                  <span>No hay metas creadas</span>
                  <p className="text-[10px] text-slate-450 leading-normal max-w-xs mt-1">Crea una meta de compra o ahorro y transfiere fondos disponibles para reservarla.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {goals.map(goal => {
                    const progressPct = goal.targetAmount > 0 
                      ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) 
                      : 0;
                    const isCompleted = goal.currentAmount >= goal.targetAmount;
                    const isAdjusting = adjustGoalId === goal.id;

                    return (
                      <div 
                        id={`mas-goal-item-${goal.id}`} 
                        key={goal.id} 
                        className="p-4 bg-slate-900/50 border border-slate-800/80 rounded-2xl space-y-3"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="text-left min-w-0">
                            <h4 className="text-xs font-extrabold text-white truncate" title={goal.name}>{goal.name}</h4>
                            <p className="text-[9px] text-slate-400 font-mono mt-0.5">Límite: {goal.deadline}</p>
                          </div>
                          
                          <div className="text-right shrink-0">
                            <span className="text-slate-400 font-mono text-[10px] block">
                              Porcentaje: <strong className={isCompleted ? 'text-emerald-400' : 'text-teal-400'}>{progressPct}%</strong>
                            </span>
                          </div>
                        </div>

                        {/* Progress Bar visual indicator */}
                        <div className="space-y-1.5">
                          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${isCompleted ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-teal-500'}`}
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-[9px] font-mono text-slate-400">
                            <span>Acumulado: {formatColones(goal.currentAmount)}</span>
                            <span>Meta: {formatColones(goal.targetAmount)}</span>
                          </div>
                        </div>

                        {isAdjusting ? (
                          <form onSubmit={handleAdjustGoalSubmit} className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-2.5">
                            <div className="flex items-center justify-between text-[9px] font-bold uppercase text-slate-400">
                              <span>Modificar reserva</span>
                              <div className="flex gap-2">
                                <label className="flex items-center gap-1 cursor-pointer">
                                  <input 
                                    type="radio" 
                                    name="adjust-action" 
                                    checked={adjustGoalType === 'depositar'} 
                                    onChange={() => setAdjustGoalType('depositar')}
                                    className="accent-teal-500 w-3 h-3"
                                  />
                                  <span>Transferir</span>
                                </label>
                                <label className="flex items-center gap-1 cursor-pointer">
                                  <input 
                                    type="radio" 
                                    name="adjust-action" 
                                    checked={adjustGoalType === 'retirar'} 
                                    onChange={() => setAdjustGoalType('retirar')}
                                    className="accent-rose-500 w-3 h-3"
                                  />
                                  <span>Liberar</span>
                                </label>
                              </div>
                            </div>

                            <div className="flex gap-1.5">
                              <input 
                                type="number" 
                                step="0.01"
                                min="0.01"
                                placeholder="Monto 0.00"
                                value={adjustGoalAmount}
                                onChange={(e) => setAdjustGoalAmount(e.target.value)}
                                className="flex-1 px-2 py-1.5 text-[11px] bg-slate-900 border border-slate-800 rounded font-mono text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                              />
                              <button
                                type="submit"
                                className="px-3 bg-teal-600 hover:bg-teal-500 text-white rounded text-[10px] font-bold"
                              >
                                CONFIRMAR
                              </button>
                              <button
                                type="button"
                                onClick={() => setAdjustGoalId(null)}
                                className="px-2.5 bg-slate-800 hover:bg-slate-755 text-slate-300 rounded text-[10px]"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {adjustError && <p className="text-[9px] font-bold text-rose-450">⚠️ {adjustError}</p>}
                          </form>
                        ) : (
                          <div className="flex items-center justify-between gap-1 border-t border-slate-800/60 pt-2.5">
                            <div className="flex gap-1.5">
                              <button 
                                onClick={() => {
                                  setAdjustGoalId(goal.id);
                                  setAdjustGoalType('depositar');
                                  setAdjustGoalAmount('');
                                  setAdjustError('');
                                }}
                                className="px-2.5 py-1.5 bg-[#122329] hover:bg-teal-600/25 border border-teal-500/20 text-teal-400 rounded-lg text-[10px] font-extrabold outline-none cursor-pointer"
                              >
                                + RESERVAR
                              </button>
                              <button 
                                onClick={() => {
                                  setAdjustGoalId(goal.id);
                                  setAdjustGoalType('retirar');
                                  setAdjustGoalAmount('');
                                  setAdjustError('');
                                }}
                                className="px-2.5 py-1.5 bg-[#1e1319] hover:bg-rose-600/25 border border-rose-500/20 text-rose-450 rounded-lg text-[10px] font-extrabold outline-none cursor-pointer"
                              >
                                - LIBERAR
                              </button>
                            </div>

                            <div className="flex gap-2">
                              <button 
                                onClick={() => openAddOverlay('meta', goal)}
                                className="text-[10px] text-slate-500 hover:text-white transition-colors cursor-pointer"
                              >
                                Editar
                              </button>
                              <button 
                                onClick={() => handleDeleteGoal(goal.id)}
                                className="text-[10px] text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                              >
                                Eliminar
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

        {/* PERSISTENT GLOBAL BOTTOM NAV-BAR WITH CENTER "+" TRIGGERS */}
        <nav className="absolute bottom-0 left-0 right-0 h-18 bg-[#090d16]/95 border-t border-slate-800/80 backdrop-blur-md flex items-center justify-around px-2 z-40 select-none pb-2 pt-1 md:rounded-b-[42px]">
          
          {/* Tab 1 button: Inicio */}
          <button 
            id="tab-btn-inicio"
            onClick={() => setActiveTab('inicio')}
            className={`flex flex-col items-center justify-center gap-1 py-1 w-14 transition-all outline-none cursor-pointer ${
              activeTab === 'inicio' ? 'text-teal-400 scale-102' : 'text-slate-500 hover:text-slate-350'
            }`}
          >
            <Home className="w-5 h-5 shrink-0" />
            <span className="text-[8.5px] font-extrabold uppercase tracking-wider">Inicio</span>
          </button>

          {/* Tab 2 button: Historics */}
          <button 
            id="tab-btn-tx"
            onClick={() => setActiveTab('transacciones')}
            className={`flex flex-col items-center justify-center gap-1 py-1 w-14 transition-all outline-none cursor-pointer ${
              activeTab === 'transacciones' ? 'text-teal-400 scale-102' : 'text-slate-500 hover:text-slate-350'
            }`}
          >
            <List className="w-5 h-5 shrink-0" />
            <span className="text-[8.5px] font-extrabold uppercase tracking-wider font-sans">Movs</span>
          </button>

          {/* Floating Central Core Action Trigger Add Button "+" */}
          <div className="relative group -mt-5">
            <button 
              id="central-floating-add-btn"
              onClick={() => openAddOverlay('gasto')}
              className="w-13 h-13 bg-teal-500 hover:bg-teal-400 text-white rounded-full flex items-center justify-center shadow-lg shadow-teal-500/20 active:scale-95 transition-all outline-none border-[3px] border-[#090d16] cursor-pointer"
              title="Registrar Movimiento"
            >
              <Plus className="w-6.5 h-6.5 text-[#03060a] stroke-[3]" />
            </button>
          </div>

          {/* Tab 3 button: Analysis */}
          <button 
            id="tab-btn-stats"
            onClick={() => setActiveTab('estadisticas')}
            className={`flex flex-col items-center justify-center gap-1 py-1 w-14 transition-all outline-none cursor-pointer ${
              activeTab === 'estadisticas' ? 'text-teal-400 scale-102' : 'text-slate-500 hover:text-slate-350'
            }`}
          >
            <PieChart className="w-5 h-5 shrink-0" />
            <span className="text-[8.5px] font-extrabold uppercase tracking-wider">Stats</span>
          </button>

          {/* Tab 4 button: More Metas */}
          <button 
            id="tab-btn-goals"
            onClick={() => setActiveTab('mas')}
            className={`flex flex-col items-center justify-center gap-1 py-1 w-14 transition-all outline-none cursor-pointer ${
              activeTab === 'mas' ? 'text-teal-400 scale-102' : 'text-slate-500 hover:text-slate-350'
            }`}
          >
            <PiggyBank className="w-5 h-5 shrink-0" />
            <span className="text-[8.5px] font-extrabold uppercase tracking-wider">Metas</span>
          </button>

        </nav>

        {/* OVERLAY FORM SHEET MODAL (Unified beautiful slider form) */}
        {isAddOpen && (
          <div className="absolute inset-0 bg-[#05070c]/85 backdrop-blur-xs flex items-end justify-center z-50 animate-fade-in">
            <div 
              id="fullscreen-add-sheet"
              className="w-full bg-[#0c1221] border-t border-slate-800 rounded-t-[32px] p-5.5 space-y-4 max-h-[85%] overflow-y-auto mb-0 shadow-2xl text-left select-none animate-slide-up pb-10"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="text-left">
                  <h3 className="text-sm font-black text-white uppercase tracking-wide">
                    {editingMovement ? 'Editar Movimiento' : (editingGoal ? 'Editar Meta' : 'Registrar')}
                  </h3>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Control de Capital</span>
                </div>
                <button 
                  onClick={() => setIsAddOpen(false)}
                  className="p-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                
                {/* Switch overlays for Category/Type (Ingreso, Gasto, Meta de Ahorro) */}
                {!editingMovement && !editingGoal && (
                  <div className="space-y-1 text-left">
                    <span className="text-[10px] font-bold text-slate-405 uppercase">Fila Contable</span>
                    <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setAddFormType('gasto');
                          setFormCategory('');
                        }}
                        className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          addFormType === 'gasto' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Gastos
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddFormType('ingreso');
                          setFormCategory('');
                        }}
                        className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          addFormType === 'ingreso' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Ingresos
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddFormType('meta');
                        }}
                        className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          addFormType === 'meta' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Metas
                      </button>
                    </div>
                  </div>
                )}

                {/* Main amount field loaded with Colones Sign */}
                <div className="space-y-1 text-left">
                  <label htmlFor="input-form-amount" className="text-[10px] font-bold text-slate-400 uppercase">
                    {addFormType === 'meta' ? 'Meta de ahorro total (Colones)' : 'Monto (Colones)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-teal-400 font-mono">₡</span>
                    <input 
                      id="input-form-amount"
                      type="number" 
                      step="0.01"
                      min="0.01"
                      required
                      placeholder="Monto total 0.00"
                      value={formAmount}
                      onChange={(e) => setFormAmount(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-xl pl-9 pr-4 py-2.5 font-mono text-white text-md focus:outline-none focus:border-teal-500 transition-all"
                    />
                  </div>
                </div>

                {/* Categories Select Dropdown */}
                {addFormType !== 'meta' && (
                  <div className="space-y-1 text-left">
                    <label htmlFor="input-form-category" className="text-[10px] font-bold text-slate-400 uppercase">Categoría</label>
                    <select
                      id="input-form-category"
                      required
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-4 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-teal-500 cursor-pointer appearance-none"
                    >
                      <option value="" disabled className="text-slate-650">Seleccionar...</option>
                      {addFormType === 'ingreso' ? (
                        INCOME_CATEGORIES.map(c => (
                          <option key={c} value={c}>{getCategoryIcon(c)} {c.toUpperCase()}</option>
                        ))
                      ) : (
                        EXPENSE_CATEGORIES.map(c => (
                          <option key={c} value={c}>{getCategoryIcon(c)} {c.toUpperCase()}</option>
                        ))
                      )}
                    </select>
                  </div>
                )}

                {/* Description input */}
                <div className="space-y-1 text-left">
                  <label htmlFor="input-form-desc" className="text-[10px] font-bold text-slate-400 uppercase">
                    {addFormType === 'meta' ? 'Identificador o Nombre de la Meta' : 'Descripción (Concepto)'}
                  </label>
                  <input 
                    id="input-form-desc"
                    type="text" 
                    placeholder={addFormType === 'meta' ? 'Ejem: Marchamo, Vacaciones, Computadora...' : 'Ejem: Compra supermercado, salario extra, etc.'}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-all"
                  />
                </div>

                {/* Date / Deadline input */}
                <div className="space-y-1 text-left">
                  <label htmlFor="input-form-date" className="text-[10px] font-bold text-slate-400 uppercase">
                    {addFormType === 'meta' ? 'Fecha Estimada Límite' : 'Fecha'}
                  </label>
                  <input 
                    id="input-form-date"
                    type="date" 
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800/80 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500 transition-all cursor-pointer"
                  />
                </div>

                {formError && <p className="text-[11px] font-bold text-rose-450 leading-relaxed pt-1">⚠️ {formError}</p>}

                {/* Bottom Submit Actions */}
                <div className="pt-3 border-t border-slate-850 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="flex-1 py-3 border border-slate-800 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer text-center outline-none"
                  >
                    CANCELAR
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-teal-650 hover:bg-teal-500 text-white font-extrabold rounded-xl text-xs transition-all cursor-pointer text-center outline-none shadow-lg shadow-teal-550/15"
                  >
                    GUARDAR
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

        {/* CUSTOM DELETE CONFIRMATION DIALOG MODAL */}
        {deleteConfirmId && (() => {
          const itemToDelete = movements.find(m => m.id === deleteConfirmId);
          if (!itemToDelete) return null;
          return (
            <div className="absolute inset-0 bg-[#05070c]/85 backdrop-blur-xs flex items-center justify-center p-5 z-50 animate-fade-in select-none">
              <div 
                id="delete-confirmation-dialog" 
                className="w-full max-w-xs bg-[#0c1221] border border-slate-800/90 rounded-[28px] p-5.5 space-y-4 shadow-2xl text-center animate-slide-up"
              >
                {/* Trash Icon Accent */}
                <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-405 flex items-center justify-center mx-auto text-lg">
                  <Trash2 className="w-5 h-5 text-rose-450" />
                </div>

                {/* Confirm Message texts */}
                <div className="space-y-1.5 text-center">
                  <h3 className="text-xs font-black text-rose-300 uppercase tracking-wider">¿Desea eliminar este movimiento?</h3>
                  <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-3 text-left space-y-1 mt-2.5">
                    <p className="text-[11px] font-bold text-white truncate">{itemToDelete.description}</p>
                    <div className="flex justify-between items-center text-[9px] font-mono mt-1">
                      <span className="text-slate-500 uppercase">{itemToDelete.category}</span>
                      <span className={itemToDelete.type === 'ingreso' ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                        {itemToDelete.type === 'ingreso' ? '+' : '-'}{formatColones(itemToDelete.amount)}
                      </span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal pt-1.5 font-medium">
                    Esta acción actualizará automáticamente su saldo disponible y reportes generales de forma permanente.
                  </p>
                </div>

                {/* Dialog buttons for Cancelar and Eliminar */}
                <div className="grid grid-cols-2 gap-2 pb-1">
                  <button 
                    id="cancel-delete-btn"
                    onClick={() => setDeleteConfirmId(null)}
                    className="py-2.5 border border-slate-800 hover:border-slate-700 hover:text-white text-slate-400 rounded-xl text-[10px] font-extrabold transition-all outline-none cursor-pointer uppercase"
                  >
                    Cancelar
                  </button>
                  <button 
                    id="confirm-delete-btn"
                    onClick={confirmarEliminarMovimiento}
                    className="py-2.5 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white rounded-xl text-[10px] font-extrabold transition-all outline-none cursor-pointer uppercase"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      </div>
    </div>
  );
}
