/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Calendar, DollarSign, Tag, FileText } from 'lucide-react';
import { Movement, MovementType, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../types';

interface MovementFormProps {
  onClose: () => void;
  onSubmit: (movementData: Omit<Movement, 'id'>) => void;
  onEditSubmit?: (id: string, movementData: Omit<Movement, 'id'>) => void;
  editingMovement?: Movement | null;
  currencySymbol: string;
}

export default function MovementForm({
  onClose,
  onSubmit,
  onEditSubmit,
  editingMovement,
  currencySymbol
}: MovementFormProps) {
  const [type, setType] = useState<MovementType>('gasto');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [errorSubmit, setErrorSubmit] = useState<string>('');

  // When editing, populate inputs
  useEffect(() => {
    if (editingMovement) {
      setType(editingMovement.type);
      setAmount(editingMovement.amount.toString());
      setDate(editingMovement.date);
      setCategory(editingMovement.category);
      setDescription(editingMovement.description);
    } else {
      // Set today's date by default
      const today = new Date();
      const formattedToday = today.toISOString().split('T')[0];
      setDate(formattedToday);
      setType('gasto');
      setAmount('');
      setCategory('');
      setDescription('');
    }
  }, [editingMovement]);

  // Update category selection list depending on transaction type
  useEffect(() => {
    if (!editingMovement) {
      setCategory('');
    }
  }, [type, editingMovement]);

  const categories = type === 'gasto' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorSubmit('');

    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorSubmit('El monto debe ser un número positivo mayor que cero.');
      return;
    }

    if (!date) {
      setErrorSubmit('Por favor, selecciona una fecha válida.');
      return;
    }

    if (!category) {
      setErrorSubmit('Por favor, selecciona una categoría.');
      return;
    }

    const mData = {
      type,
      amount: parsedAmount,
      date,
      category,
      description: description.trim() || 'Sin descripción'
    };

    if (editingMovement && onEditSubmit) {
      onEditSubmit(editingMovement.id, mData);
    } else {
      onSubmit(mData);
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in animate-duration-150">
      <div 
        id="movement-form-modal"
        className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-xl border border-slate-200 flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-md font-bold text-slate-900">
              {editingMovement ? 'Editar Movimiento' : 'Agregar Nuevo Movimiento'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">Registra con precisión tus ingresos o gastos financieros</p>
          </div>
          <button
            id="close-form-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-left">
          
          {/* Double Switch for Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tipo de Registración</label>
            <div className="grid grid-cols-2 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
              <button
                id="type-gasto-btn"
                type="button"
                onClick={() => setType('gasto')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  type === 'gasto'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                }`}
              >
                Gasto / Salida
              </button>
              <button
                id="type-ingreso-btn"
                type="button"
                onClick={() => setType('ingreso')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  type === 'ingreso'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                }`}
              >
                Ingreso / Entrada
              </button>
            </div>
          </div>

          {/* Amount field */}
          <div>
            <label htmlFor="form-amount" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Monto</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold select-none">{currencySymbol}</span>
              <input
                id="form-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
                className="w-full bg-transparent border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-md font-bold font-mono text-slate-900 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 hover:border-slate-300 transition-all font-sans"
              />
            </div>
          </div>

          {/* Date field */}
          <div>
            <label htmlFor="form-date" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Fecha</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                <Calendar className="w-4.5 h-4.5" />
              </span>
              <input
                id="form-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-transparent border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 hover:border-slate-300 transition-all cursor-pointer"
              />
            </div>
          </div>

          {/* Category Selector */}
          <div>
            <label htmlFor="form-category" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Categoría</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Tag className="w-4.5 h-4.5" />
              </span>
              <select
                id="form-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-10 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 hover:border-slate-300 transition-all cursor-pointer appearance-none"
              >
                <option value="" disabled className="text-slate-400">Seleccionar categoría...</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] text-slate-400 pointer-events-none font-bold">▼</div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="form-description" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Descripción (Opcional)</label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-slate-400">
                <FileText className="w-4.5 h-4.5" />
              </span>
              <textarea
                id="form-description"
                rows={2}
                placeholder="Ejemplo: Compra de despensa semanal, regalo, servicio público..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-transparent border border-slate-200 rounded-xl pl-11 pr-4 py-2.5 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 hover:border-slate-300 transition-all resize-none"
              />
            </div>
          </div>

          {/* Error Message */}
          {errorSubmit && (
            <div id="form-error-alert" className="p-3.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold leading-relaxed border border-rose-100">
              ⚠️ {errorSubmit}
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              id="cancel-form-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors w-full sm:w-auto cursor-pointer"
            >
              Cancelar
            </button>
            <button
              id="submit-form-btn"
              type="submit"
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold text-white transition-all w-full sm:w-auto cursor-pointer ${
                type === 'gasto'
                  ? 'bg-rose-600 hover:bg-rose-700 shadow-sm'
                  : 'bg-teal-600 hover:bg-teal-700 shadow-sm'
              }`}
            >
              {editingMovement ? 'Guardar Cambios' : 'Agregar Movimiento'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
