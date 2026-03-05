
import React, { useState, useEffect } from 'react';
import { driveService } from '../services/googleDriveService';
import { parseExcel } from '../services/excelService';
import { ExcelDataTable } from '../components/ExcelViewer/ExcelDataTable';
import { ExcelSheetData, WorkbookData, DriveFile } from '../types';

interface SharedExcelPageProps {
  fileId: string;
  t: any;
  lang: string;
  onGoToMyFiles: () => void;
}

export const SharedExcelPage = ({ fileId, t, lang, onGoToMyFiles }: SharedExcelPageProps) => {
  const [activeData, setActiveData] = useState<WorkbookData | null>(null);
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);
  const [fileMeta, setFileMeta] = useState<DriveFile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  useEffect(() => {
    const loadSharedFile = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Cố gắng lấy metadata trước
        try {
          const meta = await driveService.getFileMetadata(fileId);
          setFileMeta(meta);
        } catch (e) {}

        const buffer = await driveService.downloadFile(fileId);
        const parsed = parseExcel(buffer);
        setActiveData(parsed);
        setActiveSheetIndex(0);
      } catch (err: any) {
        setError(err.message || t.shared_file_error);
      } finally {
        setIsLoading(false);
      }
    };
    loadSharedFile();
  }, [fileId]);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-4 bg-white">
        <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="font-black text-[10px] uppercase tracking-widest text-indigo-600 animate-pulse">{t.loading_files}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 bg-white text-center">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        </div>
        <h2 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tight">{t.error_loading_file}</h2>
        <p className="text-slate-500 text-sm mb-8 max-w-md">{error}</p>
        <button onClick={onGoToMyFiles} className="bg-indigo-600 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-200">
          {t.btn_go_to_my_files}
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-white">
      {/* Header riêng cho Shared View */}
      <div className="bg-indigo-600 text-white px-4 py-2 md:px-6 md:py-4 flex flex-row items-center justify-between gap-2 shadow-lg z-30 flex-shrink-0">
        <div className="flex items-center space-x-2 md:space-x-3 min-w-0">
          <div className="w-8 h-8 md:w-10 md:h-10 bg-white text-indigo-600 rounded-lg md:rounded-xl flex items-center justify-center shadow-xl flex-shrink-0">
             <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          </div>
          <div className="min-w-0">
            <h1 className="text-sm md:text-xl font-black tracking-tight truncate text-white uppercase md:normal-case">
              {activeData?.sheetName || fileMeta?.name || t.shared_view_title}
            </h1>
            <p className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest text-indigo-100 truncate opacity-80">
              {fileMeta?.name && fileMeta.name !== "Shared_File" ? fileMeta.name : t.shared_view_title}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={onGoToMyFiles} className="px-3 py-2 md:px-6 md:py-2.5 bg-white text-indigo-600 rounded-lg md:rounded-xl font-black uppercase tracking-widest text-[8px] md:text-[10px] hover:bg-indigo-50 shadow-lg active:scale-95 flex items-center space-x-1 md:space-x-2 flex-shrink-0">
             <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
             <span className="hidden xs:inline">{t.btn_go_to_my_files}</span>
             <span className="xs:hidden">{t.btn_share_mobile}</span>
          </button>
        </div>
      </div>

      {activeData && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Sheet Tabs */}
          {activeData.length > 1 && (
            <div className="bg-white border-b border-slate-200 px-4 flex items-center overflow-x-auto no-scrollbar flex-shrink-0">
              {activeData.map((sheet, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveSheetIndex(idx);
                    setCurrentPage(1);
                  }}
                  className={`px-4 py-3 text-[10px] font-black uppercase tracking-widest whitespace-nowrap border-b-2 transition-all ${
                    activeSheetIndex === idx
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {sheet.sheetName}
                </button>
              ))}
            </div>
          )}
          
          <ExcelDataTable 
            data={activeData[activeSheetIndex]}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            rowsPerPage={rowsPerPage}
            setRowsPerPage={setRowsPerPage}
            t={t}
          />
        </div>
      )}
    </div>
  );
};
