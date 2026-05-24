/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Home, 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  BarChart3, 
  Menu, 
  X,
  DollarSign
} from 'lucide-react';
import { ActiveSection } from '../types';

interface SidebarProps {
  activeSection: ActiveSection;
  setActiveSection: (section: ActiveSection) => void;
}

export default function Sidebar({ activeSection, setActiveSection }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'inicio', label: 'Inicio', icon: Home, color: 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' },
    { id: 'ingresos', label: 'Ingresos', icon: TrendingUp, color: 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50' },
    { id: 'gastos', label: 'Gastos', icon: TrendingDown, color: 'text-rose-600 hover:text-rose-700 hover:bg-rose-50' },
    { id: 'ahorros', label: 'Metas de Ahorro', icon: PiggyBank, color: 'text-cyan-600 hover:text-cyan-700 hover:bg-cyan-50' },
    { id: 'reportes', label: 'Reportes', icon: BarChart3, color: 'text-teal-600 hover:text-teal-700 hover:bg-teal-50' },
  ] as const;

  const handleSelection = (section: ActiveSection) => {
    setActiveSection(section);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <header className="lg:hidden h-16 bg-white border-b border-slate-200 fixed top-0 left-0 right-0 z-40 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white shadow-sm shadow-teal-600/20">
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-none">Finanza</h1>
            <span className="text-[9px] text-teal-600 font-semibold tracking-wider">MI CAPITAL</span>
          </div>
        </div>
        
        <button
          id="mobile-menu-toggle"
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all"
          aria-label="Abrir Menú"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div 
          id="mobile-drawer-backdrop"
          className="lg:hidden fixed inset-0 bg-slate-900/10 backdrop-blur-xs z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Drawer Menu */}
      <aside 
        id="mobile-drawer-sidebar"
        className={`lg:hidden fixed top-0 bottom-0 left-0 w-72 bg-white border-r border-slate-200 z-50 transform transition-transform duration-350 cubic-bezier(0.16, 1, 0.3, 1) flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white">
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-none">Finanza</h2>
              <span className="text-[9px] text-teal-600 font-semibold tracking-wider">CONTROL MANUAL</span>
            </div>
          </div>
          <button 
            id="mobile-drawer-close"
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isSelected = activeSection === item.id;
            return (
              <button
                id={`mobile-nav-${item.id}`}
                key={item.id}
                onClick={() => handleSelection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isSelected 
                    ? 'bg-teal-50 text-teal-700 font-semibold' 
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                }`}
              >
                <IconComponent className={`w-5 h-5 ${isSelected ? 'text-teal-600' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 bg-slate-50/50">
          <div className="text-center">
            <p className="text-[11px] font-semibold text-slate-400">Control de Finanzas v1.1.0</p>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Minimalismo Puro</p>
          </div>
        </div>
      </aside>

      {/* Desktop Persistent Sidebar */}
      <aside 
        id="desktop-sidebar"
        className="hidden lg:flex flex-col w-64 border-r border-slate-200 bg-white h-screen fixed left-0 top-0 z-30"
      >
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white shadow-sm shadow-teal-600/10">
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 leading-none">Finanza</h2>
              <span className="text-[9px] text-teal-600 font-semibold tracking-wider block mt-0.5 uppercase">MI CAPITAL</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isSelected = activeSection === item.id;
            return (
              <button
                id={`desktop-nav-${item.id}`}
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  isSelected 
                    ? 'bg-teal-50 text-teal-700 font-semibold' 
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                }`}
              >
                <IconComponent className={`w-4.5 h-4.5 ${isSelected ? 'text-teal-600' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-6 border-t border-slate-200 bg-slate-50/10">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/65">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Versión Premium</p>
            <p className="text-xs text-slate-500 mb-2.5 leading-normal">Desbloquea exportación PDF y sincronización.</p>
            <button className="w-full py-1.5 bg-slate-900 text-white text-[10px] font-bold rounded-md hover:bg-slate-800 transition-colors uppercase tracking-wider cursor-pointer">Actualizar</button>
          </div>
        </div>
      </aside>
    </>
  );
}
