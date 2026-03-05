
import React, { useState, useMemo } from 'react';
import { FilterRule } from '../../types';

interface ExcelFilterSystemProps {
  columns: string[];
  rows: Record<string, any>[];
  filters: FilterRule[];
  setFilters: React.Dispatch<React.SetStateAction<FilterRule[]>>;
  t: any;
}

export const ExcelFilterSystem = ({ columns, rows, filters, setFilters, t }: ExcelFilterSystemProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const addFilter = () => {
    const newFilter: FilterRule = {
      id: Math.random().toString(36).substr(2, 9),
      column: columns[0] || '',
      operator: 'contains',
      value: ''
    };
    setFilters([...filters, newFilter]);
    setIsOpen(true);
  };

  const updateFilter = (id: string, updates: Partial<FilterRule>) => {
    setFilters(filters.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const removeFilter = (id: string) => {
    setFilters(filters.filter(f => f.id !== id));
  };

  const clearAll = () => {
    setFilters([]);
  };

  // Get unique values for a column to show in dropdown
  const getUniqueValues = (column: string) => {
    const values = new Set<string>();
    rows.forEach(row => {
      const val = row[column];
      if (val !== undefined && val !== null && val !== '') {
        values.add(String(val));
      }
    });
    return Array.from(values).sort();
  };

  const operators = [
    { value: 'contains', label: t.op_contains },
    { value: 'equals', label: t.op_equals },
    { value: 'startsWith', label: t.op_startsWith },
    { value: 'endsWith', label: t.op_endsWith },
    { value: 'greaterThan', label: t.op_greaterThan },
    { value: 'lessThan', label: t.op_lessThan },
    { value: 'isEmpty', label: t.op_isEmpty },
    { value: 'isNotEmpty', label: t.op_isNotEmpty },
  ];

  return (
    <div className="relative">
      <div className="flex items-center space-x-2">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all border ${
            filters.length > 0 
              ? 'bg-indigo-50 border-indigo-200 text-indigo-600' 
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
          <span>{t.btn_add_filter}</span>
          {filters.length > 0 && (
            <span className="bg-indigo-600 text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px]">
              {filters.length}
            </span>
          )}
        </button>
        
        {filters.length > 0 && (
          <button 
            onClick={clearAll}
            className="text-[10px] font-bold text-slate-400 hover:text-red-500 uppercase tracking-widest"
          >
            {t.btn_clear_filters}
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-[320px] md:w-[450px] bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 p-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t.filter_active}</h3>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
            {filters.length === 0 ? (
              <div className="text-center py-6 border-2 border-dashed border-slate-100 rounded-xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No filters added</p>
              </div>
            ) : (
              filters.map((filter) => (
                <div key={filter.id} className="flex flex-col md:flex-row items-start md:items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                  <select 
                    value={filter.column}
                    onChange={(e) => updateFilter(filter.id, { column: e.target.value, value: '' })}
                    className="flex-1 min-w-0 bg-white border border-slate-200 rounded-lg text-[10px] font-bold px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {columns.map(col => <option key={col} value={col}>{col}</option>)}
                  </select>

                  <select 
                    value={filter.operator}
                    onChange={(e) => updateFilter(filter.id, { operator: e.target.value as any })}
                    className="w-full md:w-32 bg-white border border-slate-200 rounded-lg text-[10px] font-bold px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {operators.map(op => <option key={op.value} value={op.value}>{op.label}</option>)}
                  </select>

                  {!['isEmpty', 'isNotEmpty'].includes(filter.operator) && (
                    <div className="flex-1 w-full relative">
                      <input 
                        list={`values-${filter.id}`}
                        type="text"
                        value={filter.value}
                        onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
                        placeholder={t.filter_value}
                        className="w-full bg-white border border-slate-200 rounded-lg text-[10px] font-bold px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <datalist id={`values-${filter.id}`}>
                        {getUniqueValues(filter.column).slice(0, 50).map(val => (
                          <option key={val} value={val} />
                        ))}
                      </datalist>
                    </div>
                  )}

                  <button 
                    onClick={() => removeFilter(filter.id)}
                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
            <button 
              onClick={addFilter}
              className="flex items-center space-x-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-700"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
              <span>{t.btn_add_filter}</span>
            </button>
            <button 
              onClick={() => setIsOpen(false)}
              className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-800"
            >
              {t.btn_confirm}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
