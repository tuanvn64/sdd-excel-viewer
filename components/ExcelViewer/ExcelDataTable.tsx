
import React, { useMemo } from 'react';
import { ExcelSheetData } from '../../types';

interface ExcelDataTableProps {
  data: ExcelSheetData;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  rowsPerPage: number;
  setRowsPerPage: (rows: number) => void;
  t: any;
  headerActions?: React.ReactNode;
}

export const ExcelDataTable = ({
  data,
  searchTerm,
  setSearchTerm,
  currentPage,
  setCurrentPage,
  rowsPerPage,
  setRowsPerPage,
  t,
  headerActions
}: ExcelDataTableProps) => {
  const normalizeString = (str: string) => {
    if (!str) return "";
    return String(str)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  };

  const filteredRows = useMemo(() => {
    if (!searchTerm) return data.rows;
    
    // Split search term by comma and clean up whitespace
    const searchTerms = searchTerm
      .split(',')
      .map(term => normalizeString(term.trim()))
      .filter(term => term !== "");
    
    if (searchTerms.length === 0) return data.rows;

    return data.rows.filter(row => 
      Object.values(row).some(val => {
        const normalizedVal = normalizeString(String(val));
        return searchTerms.some(term => normalizedVal.includes(term));
      })
    );
  }, [data.rows, searchTerm]);

  const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  const hasTableData = data.columns.length > 0;

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full">
      <div className="px-4 py-2 md:px-6 md:py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white z-10 flex-shrink-0">
        <div className="flex flex-col flex-1 gap-2">
          {data.notes && data.notes.length > 0 && (
            <div className="mb-2 p-3 bg-amber-50 border border-amber-100 rounded-xl">
              <div className="flex items-center space-x-2 mb-1">
                <svg className="w-3 h-3 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-700">{t.notes_label || "Notes"}</span>
              </div>
              <div className="space-y-1">
                {data.notes.map((note, idx) => (
                  <p key={idx} className="text-[11px] text-amber-800 font-medium leading-relaxed">{note}</p>
                ))}
              </div>
            </div>
          )}
          {hasTableData && (
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <input 
                type="text" 
                className="block w-full pl-9 pr-9 py-2 md:py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all outline-none text-xs md:text-sm font-medium" 
                placeholder={t.search_placeholder} 
                value={searchTerm} 
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} 
              />
              {searchTerm && (
                <button onClick={() => { setSearchTerm(''); setCurrentPage(1); }} className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600">
                  <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              )}
            </div>
          )}
        </div>
        {headerActions}
      </div>

      {hasTableData ? (
        <>
          <div className="flex-1 overflow-auto custom-scrollbar relative bg-white border-b border-slate-100">
            <table className="w-full border-collapse text-[10px] md:text-xs">
              <thead className="sticky top-0 z-20 bg-slate-50 shadow-sm">
                <tr>
                  {data.columns.map((col, i) => (
                    <th key={i} className="px-3 py-2.5 md:px-6 md:py-4 text-left font-black text-slate-500 uppercase tracking-widest bg-slate-50 whitespace-nowrap border-b border-slate-200">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedRows.length > 0 ? (
                  paginatedRows.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                      {data.columns.map((col, j) => (
                        <td key={j} className="px-3 py-2 md:px-6 md:py-3 text-slate-600 whitespace-nowrap">{row[col]}</td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={data.columns.length} className="px-6 py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                      {searchTerm ? t.no_results_found : "- - -"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-2 md:px-6 md:py-4 bg-white border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-3 flex-shrink-0">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1">
              <span className="text-[10px] md:text-xs font-bold text-slate-500">
                {t.total_rows}: <span className="text-slate-900 font-black">{filteredRows.length.toLocaleString()}</span>
              </span>
              <div className="flex items-center space-x-1 md:space-x-2">
                <span className="text-[10px] md:text-xs font-bold text-slate-500">{t.rows_per_page}:</span>
                <select 
                  value={rowsPerPage} 
                  onChange={(e) => { setRowsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                  className="bg-slate-50 border border-slate-200 rounded-lg text-[10px] md:text-xs font-black px-1.5 py-0.5 md:px-2 md:py-1 outline-none"
                >
                  {[20, 50, 100, 200, 500].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-3 md:space-x-4 bg-slate-50 p-0.5 md:p-1 rounded-xl border border-slate-100">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} className="p-1.5 md:p-2 bg-white border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-100 shadow-sm active:scale-95">
                <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <div className="text-[10px] md:text-xs font-black text-slate-700 uppercase tracking-tighter flex items-center space-x-1">
                <span>{t.page_label}</span>
                <span className="bg-white px-2 py-0.5 md:px-3 md:py-1 rounded-lg border border-slate-200 min-w-[24px] md:min-w-[30px] text-center">{currentPage}</span>
                <span className="text-slate-400 font-bold mx-0.5">/</span>
                <span className="text-slate-500">{totalPages || 1}</span>
              </div>
              <button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} className="p-1.5 md:p-2 bg-white border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-100 shadow-sm active:scale-95">
                <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-slate-50/30">
          <div className="text-center p-8">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{t.no_table_data || "No table data in this sheet"}</p>
          </div>
        </div>
      )}
    </div>
  );
};
