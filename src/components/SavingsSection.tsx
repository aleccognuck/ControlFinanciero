/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  PiggyBank, 
  Plus, 
  Trash2, 
  Calendar, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  Percent,
  PlusCircle,
  MinusCircle,
  X,
  Edit2
} from 'lucide-react';
import { SavingsGoal } from '../types';

interface SavingsSectionProps {
  goals: SavingsGoal[];
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onUpdateGoal: (id: string, updated: SavingsGoal) => void;
  onDeleteGoal: (id: string) => void;
  currencySymbol: string;
}

export default function SavingsSection({
  goals,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  currencySymbol
}: SavingsSectionProps) {
  // Goal modal creation states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [errorText, setErrorText] = useState('');
  
  // Edit mode target
  const [editingId, setEditingId] = useState<string | null>(null);

  // Quick Action Deposit/Withdraw Status
  const [activeAdjustId, setActiveAdjustId] = useState<string | null>(null);
  const [adjustType, setAdjustType] = useState<'add' | 'sub'>('add');
  const [adjustVal, setAdjustVal] = useState('');
  const [errorAdjust, setErrorAdjust] = useState('');

  const formatValue = (value: number) => {
    const isNegative = value < 0;
    const rounded = Math.round(Math.abs(value));
    const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return isNegative ? `-${formatted}` : formatted;
  };

  const handleOpenNewModal = () => {
    setName('');
    setTargetAmount('');
    setCurrentAmount('');
    
    const today = new Date();
    // Default deadline 6 months later
    today.setMonth(today.getMonth() + 6);
    setDeadline(today.toISOString().split('T')[0]);
    
    setDescription('');
    setErrorText('');
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (goal: SavingsGoal) => {
    setName(goal.name);
    setTargetAmount(goal.targetAmount.toString());
    setCurrentAmount(goal.currentAmount.toString());
    setDeadline(goal.deadline);
    setDescription(goal.description);
    setErrorText('');
    setEditingId(goal.id);
    setIsModalOpen(true);
  };

  const handleApplyAdjust = (goal: SavingsGoal) => {
    setErrorAdjust('');
    const amountFloat = parseFloat(adjustVal);
    if (!adjustVal || isNaN(amountFloat) || amountFloat <= 0) {
      setErrorAdjust('Ingresa un monto positivo mayor a cero.');
      return;
    }

    let nextAmount = goal.currentAmount;
    if (adjustType === 'add') {
      nextAmount += amountFloat;
    } else {
      if (amountFloat > goal.currentAmount) {
        setErrorAdjust('No puedes retirar más de lo ahorrado.');
        return;
      }
      nextAmount -= amountFloat;
    }

    onUpdateGoal(goal.id, {
      ...goal,
      currentAmount: parseFloat(nextAmount.toFixed(2))
    });

    setActiveAdjustId(null);
    setAdjustVal('');
    setErrorAdjust('');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    if (!name.trim()) {
      setErrorText('El nombre de la meta es obligatorio.');
      return;
    }

    const target = parseFloat(targetAmount);
    if (!targetAmount || isNaN(target) || target <= 0) {
      setErrorText('La meta de ahorro debe ser un número positivo.');
      return;
    }

    const current = currentAmount ? parseFloat(currentAmount) : 0;
    if (isNaN(current) || current < 0) {
      setErrorText('El ahorro inicial debe ser cero o un número positivo.');
      return;
    }
    
    if (current > target) {
      setErrorText('El ahorro acumulado inicial no puede exceder la meta.');
      return;
    }

    if (!deadline) {
      setErrorText('Ingresa una fecha límite válida.');
      return;
    }

    const goalData = {
      name: name.trim(),
      targetAmount: target,
      currentAmount: current,
      deadline,
      description: description.trim() || 'Meta de ahorro'
    };

    if (editingId) {
      onUpdateGoal(editingId, { id: editingId, ...goalData });
    } else {
      onAddGoal(goalData);
    }

    setIsModalOpen(false);
  };

  return (
    <div id="savings-dashboard-workspace" className="space-y-6">
        {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="text-left">
          <h2 className="text-md font-bold text-slate-900 flex items-center gap-2">
            🎯 Metas de Ahorro y Futuro
          </h2>
          <p className="text-xs text-slate-400 mt-1">Establece objetivos de ahorro y aporta fondos para alcanzarlos poco a poco</p>
        </div>
        <button
          id="trigger-add-goal-btn"
          onClick={handleOpenNewModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer hover:bg-teal-700 transition-all"
        >
          <Plus className="w-4 h-4" /> Crear Nueva Meta
        </button>
      </div>

      {/* Target Grid */}
      {goals.length === 0 ? (
        <div id="no-goals-alert" className="p-16 text-center bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-teal-50 border border-teal-150 text-teal-600 rounded-xl flex items-center justify-center mb-4">
            <PiggyBank className="w-8 h-8" />
          </div>
          <p className="text-slate-900 font-bold text-sm">No tienes metas de ahorro formuladas</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm leading-relaxed">
            Tus ahorros del balance se actualizan en base a lo que decidas reservar aquí. ¡Registra tus aspiraciones (ejemplo: fondo de emergencias, viaje, etc.)!
          </p>
          <button
            id="empty-state-add-goal-btn"
            onClick={handleOpenNewModal}
            className="mt-6 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Crear primer objetivo
          </button>
        </div>
      ) : (
        <div id="active-goals-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          {goals.map((goal) => {
            const progressPct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)) || 0;
            const isCompleted = goal.currentAmount >= goal.targetAmount;
            const isAdjusting = activeAdjustId === goal.id;

            return (
              <div 
                id={`goal-card-${goal.id}`}
                key={goal.id}
                className={`bg-white border rounded-2xl p-6 shadow-xs flex flex-col justify-between transition-all relative ${
                  isCompleted 
                    ? 'border-emerald-300 bg-emerald-50/15' 
                    : 'border-slate-200'
                }`}
              >
                {/* Ribbon is completed */}
                {isCompleted && (
                  <span className="absolute top-4 right-4 flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2.5 py-1 rounded-full border border-emerald-200 uppercase tracking-wider">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Meta Lograda!
                  </span>
                )}

                {/* Card Title & Info */}
                <div className="space-y-1.5 pr-20">
                  <h4 className="text-base font-bold text-slate-900 tracking-tight">{goal.name}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{goal.description}</p>
                </div>

                {/* Progress Indicators */}
                <div className="mt-6 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Progreso</span>
                    <span className={`text-xs font-mono font-bold ${isCompleted ? 'text-emerald-600' : 'text-slate-700'}`}>
                      {progressPct}% ({currencySymbol}{formatValue(goal.currentAmount)} / {currencySymbol}{formatValue(goal.targetAmount)})
                    </span>
                  </div>

                  {/* Progress bar wrap */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex select-none">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ease-out ${
                        isCompleted ? 'bg-emerald-500' : 'bg-teal-600'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Date & Deadline */}
                <div className="mt-5 flex items-center justify-between text-xs font-semibold text-slate-500 border-b border-dashed border-slate-200 pb-4">
                  <span className="flex items-center gap-1.5 font-mono text-[11px]">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    Meta: {goal.deadline}
                  </span>
                  <span className="text-slate-400 text-[11px] font-medium">
                    Faltan por ahorrar: <strong className="text-slate-700 font-mono font-bold">{currencySymbol}{formatValue(Math.max(0, goal.targetAmount - goal.currentAmount))}</strong>
                  </span>
                </div>

                {/* Depositing Drawer Container */}
                {isAdjusting ? (
                  <div id={`adjust-panel-${goal.id}`} className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">
                        {adjustType === 'add' ? ' Aportar fondos a:' : ' Retirar fondos de:'} {goal.name}
                      </span>
                      <button 
                        id={`cancel-adjust-${goal.id}`}
                        onClick={() => {
                          setActiveAdjustId(null);
                          setAdjustVal('');
                          setErrorAdjust('');
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">{currencySymbol}</span>
                        <input
                          id={`adjust-input-${goal.id}`}
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={adjustVal}
                          onChange={(e) => setAdjustVal(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg pl-6 pr-3 py-1.5 text-xs font-bold font-mono text-slate-850"
                        />
                      </div>
                      <button
                        id={`submit-adjust-${goal.id}`}
                        onClick={() => handleApplyAdjust(goal)}
                        className={`px-4 py-1.5 text-xs font-bold text-white rounded-lg transition-colors cursor-pointer ${
                          adjustType === 'add' ? 'bg-teal-600 hover:bg-teal-700' : 'bg-slate-800 hover:bg-slate-900'
                        }`}
                      >
                        Aplicar
                      </button>
                    </div>
                    {errorAdjust && (
                      <p id={`adjust-error-${goal.id}`} className="text-[10px] font-bold text-rose-600 leading-none">⚠️ {errorAdjust}</p>
                    )}
                  </div>
                ) : (
                  /* Standard Bottom Controls */
                  <div className="mt-5 pt-1.5 flex items-center justify-between gap-2.5">
                    
                    {/* Quick Add/Subtract Actions */}
                    <div className="flex items-center gap-1.5">
                      <button
                        id={`deposit-btn-${goal.id}`}
                        type="button"
                        onClick={() => {
                          setAdjustType('add');
                          setActiveAdjustId(goal.id);
                          setAdjustVal('');
                          setErrorAdjust('');
                        }}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-teal-700 bg-teal-50 hover:bg-teal-100/80 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                        title="Aportar dinero"
                      >
                        <PlusCircle className="w-4 h-4" /> Aportar
                      </button>
                      
                      <button
                        id={`withdraw-btn-${goal.id}`}
                        type="button"
                        onClick={() => {
                          setAdjustType('sub');
                          setActiveAdjustId(goal.id);
                          setAdjustVal('');
                          setErrorAdjust('');
                        }}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-slate-655 bg-slate-50 hover:bg-slate-100 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                        title="Retirar dinero"
                        disabled={goal.currentAmount <= 0}
                      >
                        <MinusCircle className="w-4 h-4" /> Retirar
                      </button>
                    </div>

                    {/* Edit or Delete Action triggers */}
                    <div className="flex items-center gap-1">
                      <button
                        id={`edit-goal-btn-${goal.id}`}
                        onClick={() => handleOpenEditModal(goal)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 cursor-pointer"
                        title="Editar meta"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        id={`delete-goal-btn-${goal.id}`}
                        onClick={() => {
                          if (window.confirm('¿Seguro que deseas eliminar este objetivo de ahorro? Los fondos acumulados volverán a estar libres.')) {
                            onDeleteGoal(goal.id);
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Eliminar meta"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* Saving Goal Create / Edit Modal Popup */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in animate-duration-150">
          <div 
            id="savings-form-modal"
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-xl border border-slate-200 flex flex-col"
          >
            {/* Modal header */}
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-md font-bold text-slate-900">
                  {editingId ? 'Editar Meta de Ahorro' : 'Definir Nueva Meta de Ahorro'}
                </h3>
              </div>
              <button
                id="close-savings-modal"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 text-left">
              
              {/* Name */}
              <div>
                <label htmlFor="goal-name" className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Nombre de la Meta</label>
                <input
                  id="goal-name"
                  type="text"
                  placeholder="Ej. Comprar Laptop, Fondo de emergencias..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Target Amount */}
                <div>
                  <label htmlFor="goal-target" className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Meta de Ahorro</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">{currencySymbol}</span>
                    <input
                      id="goal-target"
                      type="number"
                      step="0.01"
                      placeholder="Ej. 1500"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl pl-7.5 pr-3 py-2.5 text-xs font-extrabold font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 text-left"
                    />
                  </div>
                </div>

                {/* Current accumulated */}
                <div>
                  <label htmlFor="goal-current" className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Ahorro Inicial</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">{currencySymbol}</span>
                    <input
                      id="goal-current"
                      type="number"
                      step="0.01"
                      placeholder="Ej. 0 o 100"
                      value={currentAmount}
                      onChange={(e) => setCurrentAmount(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl pl-7.5 pr-3 py-2.5 text-xs font-extrabold font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 text-left"
                    />
                  </div>
                </div>
              </div>

              {/* Deadline */}
              <div>
                <label htmlFor="goal-deadline" className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Fecha Límite</label>
                <input
                  id="goal-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 cursor-pointer"
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="goal-desc" className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Comentarios / Breve nota</label>
                <textarea
                  id="goal-desc"
                  rows={2}
                  placeholder="Escribe alguna motivación o plan para este ahorro..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 resize-none"
                />
              </div>

              {errorText && (
                <div id="savings-error-alert" className="p-3 bg-rose-50 text-rose-700 text-[11px] font-bold rounded-xl border border-rose-100">
                  ⚠️ {errorText}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2.5 justify-end pt-4 border-t border-slate-200">
                <button
                  id="cancel-savings-btn"
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-500 rounded-lg cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  id="submit-savings-btn"
                  type="submit"
                  className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-xs font-bold text-white rounded-lg shadow-sm cursor-pointer transition-all"
                >
                  {editingId ? 'Guardar Cambios' : 'Crear Meta'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
