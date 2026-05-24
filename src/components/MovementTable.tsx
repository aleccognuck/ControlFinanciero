/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  ArrowUpRight, 
  ArrowDownLeft, 
  SlidersHorizontal,
  CalendarDays,
  CalendarRange,
  XCircle,
  Tag
} from 'lucide-react';
import { Movement, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../types';

interface MovementTableProps {
  movements: Movement[];
  onEdit: (movement: Movement) => void;
  onDelete: (id: string) => void;
  currencySymbol: string;
}

export default function MovementTable({
  movements,
  onEdit,
  onDelete,
  currencySymbol
}: MovementTableProps) {
  // Filters States
  const [filterType, setFilterType] = useState<'todos' | 'ingreso' | 'gasto'>('todos');
  const [filterCategory, setFilterCategory] = useState<string>('todas');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const formatValue = (value: number) => {
    const isNegative = value < 0;
    const rounded = Math.round(Math.abs(value));
    const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return isNegative ? `-${formatted}` : formatted;
  };

  const getCategoryColor = (category: string, type: string) => {
    if (type === 'ingreso') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-100';
    }
    switch (category) {
      case 'comida': return 'bg-amber-50 text-amber-800 border-amber-100';
      case 'transporte': return 'bg-sky-50 text-sky-800 border-sky-100';
      case 'servicios': return 'bg-blue-50 text-blue-800 border-blue-100';
      case 'estudios': return 'bg-purple-50 text-purple-800 border-purple-100';
      case 'entretenimiento': return 'bg-pink-50 text-pink-800 border-pink-100';
      default: return 'bg-slate-50 text-slate-800 border-slate-150';
    }
  };

  // Reset filters
  const resetFilters = () => {
    setFilterType('todos');
    setFilterCategory('todas');
    setStartDate('');
    setEndDate('');
    setSearchTerm('');
  };

  // Filtered array calculation
  const filteredMovements = movements.filter((item) => {
    // 1. Filter by Movement Type
    if (filterType !== 'todos' && item.type !== filterType) {
      return false;
    }

    // 2. Filter by Category
    if (filterCategory !== 'todas' && item.category !== filterCategory) {
      return false;
    }

    // 3. Filter by Date range
    if (startDate && item.date < startDate) {
      return false;
    }
    if (endDate && item.date > endDate) {
      return false;
    }

    // 4. Search by description or category name
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const descMatch = item.description.toLowerCase().includes(searchLower);
      const catMatch = item.category.toLowerCase().includes(searchLower);
      if (!descMatch && !catMatch) {
         return false;
      }
    }

    return true;
  });

  // Categories lists depending on type
  const activeCategories = filterType === 'ingreso' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div id="movement-table-section" className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col p-6 space-y-6">
      
      {/* Title & Interactive Filter Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-md font-bold text-slate-900 flex items-center gap-2">
            📊 Historial de Transacciones
          </h3>
          <p className="text-xs text-slate-400 mt-1">Busca, filtra, edita o elimina los movimientos manuales registrados</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-mono bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-slate-500">
            Total listado: <strong>{filteredMovements.length}</strong> {filteredMovements.length === 1 ? 'registro' : 'registros'}
          </span>
          {movements.length > 0 && (
            <button
              id="clear-filters-btn"
              onClick={resetFilters}
              className="text-xs font-semibold px-3 py-1.5 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-all cursor-pointer"
            >
              Limpiar Filtros
            </button>
          )}
        </div>
      </div>

      {/* Filters Box */}
      <div className="p-4 rounded-xl bg-slate-50/50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        
        {/* Search */}
        <div className="space-y-1 text-left">
          <label htmlFor="search-input" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Buscador</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              id="search-input"
              type="text"
              placeholder="Buscar por descripción..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 transition-all"
            />
          </div>
        </div>

        {/* Type Filter */}
        <div className="space-y-1 text-left">
          <label htmlFor="filter-type-select" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tipo</label>
          <div className="relative">
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5 pointer-events-none" />
            <select
              id="filter-type-select"
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value as 'todos' | 'ingreso' | 'gasto');
                setFilterCategory('todas'); // reset category when changing type
              }}
              className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 transition-all cursor-pointer"
            >
              <option value="todos">Todos los tipos</option>
              <option value="ingreso">🟢 Ingresos</option>
              <option value="gasto">🔴 Gastos</option>
            </select>
          </div>
        </div>

        {/* Category Filter */}
        <div className="space-y-1 text-left">
          <label htmlFor="filter-category-select" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Categoría</label>
          <div className="relative">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5 pointer-events-none" />
            <select
              id="filter-category-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 transition-all cursor-pointer"
              disabled={filterType === 'todos'}
            >
              <option value="todas">{filterType === 'todos' ? 'Activa Tipo primero' : 'Todas las categorías'}</option>
              {filterType !== 'todos' && activeCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Start Date */}
        <div className="space-y-1 text-left">
          <label htmlFor="filter-start-date" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Desde Fecha</label>
          <div className="relative">
            <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5 pointer-events-none" />
            <input
              id="filter-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 transition-all cursor-pointer"
            />
          </div>
        </div>

        {/* End Date */}
        <div className="space-y-1 text-left">
          <label htmlFor="filter-end-date" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Hasta Fecha</label>
          <div className="relative">
            <CalendarRange className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5 pointer-events-none" />
            <input
              id="filter-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-600 transition-all cursor-pointer"
            />
          </div>
        </div>

      </div>

      {/* Grid or Table List */}
      {filteredMovements.length === 0 ? (
        <div id="no-movements-alert" className="p-12 text-center flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/15">
          <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-300 mb-4">
            <XCircle className="w-7 h-7" />
          </div>
          <p className="text-slate-900 font-bold text-sm">No se encontraron movimientos registrados</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm leading-normal">
            {movements.length === 0 
              ? 'La aplicación está completamente vacía y lista para tu control de finanzas. ¡Utiliza los botones superiores de agregar ingreso o gasto manual!' 
              : 'Cambia los filtros de búsqueda para encontrar los registros ingresados.'}
          </p>
          {movements.length > 0 && (
            <button
              id="reset-filters-inner-btn"
              onClick={resetFilters}
              className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-all cursor-pointer"
            >
              Mostrar todo el historial
            </button>
          )}
        </div>
      ) : (

        /* Responsive Container */
        <div className="overflow-x-auto -mx-6">
          <div className="inline-block min-w-full align-middle px-6">
            <div className="overflow-hidden border border-slate-200 rounded-xl">
              <table id="movements-main-table" className="min-w-full divide-y divide-slate-200 text-left">
                <thead className="bg-slate-50 select-none">
                  <tr>
                    <th className="px-5 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Fecha</th>
                    <th className="px-5 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Tipo</th>
                    <th className="px-5 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Categoría</th>
                    <th className="px-5 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Descripción</th>
                    <th className="px-5 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Monto</th>
                    <th className="px-5 py-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {filteredMovements.map((item) => (
                    <tr 
                      id={`movement-row-${item.id}`}
                      key={item.id} 
                      className="hover:bg-slate-50/40 transition-colors group"
                    >
                      {/* Date */}
                      <td className="px-5 py-4 whitespace-nowrap text-xs font-semibold font-mono text-slate-500">
                        {item.date}
                      </td>
                      
                      {/* Type Label */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        {item.type === 'ingreso' ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 uppercase tracking-wider">
                            <ArrowUpRight className="w-3 h-3 text-emerald-600" /> Ingreso
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-rose-800 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100 uppercase tracking-wider">
                            <ArrowDownLeft className="w-3 h-3 text-rose-500" /> Gasto
                          </span>
                        )}
                      </td>
                      
                      {/* Category Label */}
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className={`inline-block text-[10px] font-bold capitalize px-2 py-0.5 rounded border ${getCategoryColor(item.category, item.type)}`}>
                          {item.category}
                        </span>
                      </td>
                      
                      {/* Description */}
                      <td className="px-5 py-4 text-xs font-semibold text-slate-700 max-w-xs truncate" title={item.description}>
                        {item.description}
                      </td>
                      
                      {/* Active Amount */}
                      <td className="px-5 py-4 whitespace-nowrap text-right text-xs">
                        <span className={`font-bold font-mono tracking-tight ${
                          item.type === 'ingreso' ? 'text-emerald-600 text-sm' : 'text-rose-600 text-sm'
                        }`}>
                          {item.type === 'ingreso' ? '+' : '-'}{currencySymbol}{formatValue(item.amount)}
                        </span>
                      </td>

                      {/* Manual Action Buttons (Editar, Eliminar) */}
                      <td className="px-5 py-4 whitespace-nowrap text-center text-xs font-medium">
                        <div className="flex items-center justify-center gap-1.5 opacity-90 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            id={`edit-btn-${item.id}`}
                            onClick={() => onEdit(item)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-all cursor-pointer"
                            title="Editar movimiento"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            id={`delete-btn-${item.id}`}
                            onClick={() => {
                              if (window.confirm('¿Seguro de eliminar esta transacción?')) {
                                onDelete(item.id);
                              }
                            }}
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                            title="Eliminar movimiento"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
