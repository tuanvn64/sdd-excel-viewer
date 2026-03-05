
import React, { useState, useEffect, useCallback } from 'react';
import { driveService } from '../services/googleDriveService';
import { parseExcel, renameFirstSheetInBuffer } from '../services/excelService';
import { ExcelDataTable } from '../components/ExcelViewer/ExcelDataTable';
import { ExcelSheetData, WorkbookData, DriveFile } from '../types';
import { isInAppBrowser, getExternalBrowserUrl } from '../services/browserUtils';

interface ExcelManagementPageProps {
  t: any;
  lang: string;
}

export const ExcelManagementPage = ({ t, lang }: ExcelManagementPageProps) => {
  const [isLoggedIn, setIsLoggedIn] = useState(driveService.isLoggedIn());
  const [userInfo, setUserInfo] = useState<any>(null);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [navigationPath, setNavigationPath] = useState<{ id: string, name: string }[]>([]);
  
  const [activeFile, setActiveFile] = useState<DriveFile | null>(null);
  const [activeData, setActiveData] = useState<WorkbookData | null>(null);
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  const [isSharingModalOpen, setIsSharingModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  // Ref for update file input
  const updateFileInputRef = React.useRef<HTMLInputElement>(null);

  // New state for mobile explorer visibility
  const [isMobileExplorerOpen, setIsMobileExplorerOpen] = useState(false);
  
  // New state for In-App Browser warning
  const [showIABWarning, setShowIABWarning] = useState(false);

  const handleAuthError = useCallback((e: any) => {
    if (e.status === 401) {
      if (isInAppBrowser()) {
        setShowIABWarning(true);
      } else {
        driveService.login();
      }
    } else {
      alert(e.message || "An error occurred");
    }
  }, []);

  const handleLogin = () => {
    if (isInAppBrowser()) {
      setShowIABWarning(true);
    } else {
      driveService.login();
    }
  };

  const fetchFiles = useCallback(async (folderId?: string) => {
    try {
      setIsLoadingList(true);
      const list = await driveService.listFiles(folderId);
      setFiles(list);
    } catch (e: any) {
      handleAuthError(e);
    } finally {
      setIsLoadingList(false);
    }
  }, [handleAuthError]);

  const loadFile = useCallback(async (fileId: string) => {
    try {
      setIsLoadingContent(true);
      setActiveData(null);
      setCurrentPage(1);
      // Close mobile explorer on file selection
      setIsMobileExplorerOpen(false);
      
      const meta = await driveService.getFileMetadata(fileId);
      setActiveFile(meta);
      const buffer = await driveService.downloadFile(fileId, meta.mimeType);
      const parsed = parseExcel(buffer);
      setActiveData(parsed);
      setActiveSheetIndex(0);
    } catch (e: any) {
      handleAuthError(e);
    } finally {
      setIsLoadingContent(false);
    }
  }, [handleAuthError]);

  const checkAuth = useCallback(async () => {
    const loggedIn = driveService.isLoggedIn();
    setIsLoggedIn(loggedIn);
    if (loggedIn) {
      try {
        const info = await driveService.getUserInfo();
        setUserInfo(info);
        
        const rootId = await driveService.ensureAppFolder();
        if (!currentFolderId || currentFolderId === 'root') {
          setCurrentFolderId(rootId);
          fetchFiles(rootId);
        }
      } catch (e) {
        if ((e as any).status === 401) handleAuthError(e);
      }
    } else {
      setUserInfo(null);
      setFiles([]);
      setActiveFile(null);
      setActiveData(null);
    }
  }, [currentFolderId, fetchFiles, handleAuthError]);

  useEffect(() => {
    driveService.initGIS().then(checkAuth);
    window.addEventListener('google-auth-change', checkAuth);
    return () => window.removeEventListener('google-auth-change', checkAuth);
  }, [checkAuth]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const originalFile = e.target.files?.[0];
    if (!originalFile) return;
    const lastDotIndex = originalFile.name.lastIndexOf('.');
    const suggestedName = lastDotIndex !== -1 ? originalFile.name.substring(0, lastDotIndex) : originalFile.name;
    const name = prompt(t.file_name_label, suggestedName);
    if (!name) return;

    try {
      setIsLoadingContent(true);
      let fileToUpload = originalFile;
      try {
        const buffer = await originalFile.arrayBuffer();
        const modifiedBuffer = renameFirstSheetInBuffer(buffer, name);
        fileToUpload = new File([modifiedBuffer], originalFile.name, { type: originalFile.type });
      } catch (err) {}
      const uploaded = await driveService.uploadFile(fileToUpload, name, currentFolderId || undefined);
      await fetchFiles(currentFolderId || undefined);
      if (uploaded?.id) loadFile(uploaded.id);
    } catch (e: any) { 
      handleAuthError(e);
    }
    finally { setIsLoadingContent(false); if(e.target) e.target.value = ''; }
  };

  const handleUpdateFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeFile) return;

    try {
      setIsLoadingContent(true);
      await driveService.updateFile(activeFile.id, file);
      // Reload the file content
      await loadFile(activeFile.id);
      alert(t.toast_upload_success);
    } catch (e: any) {
      handleAuthError(e);
    } finally {
      setIsLoadingContent(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleCreateFolder = async () => {
    const name = prompt(t.folder_name_label, "New Folder");
    if (!name) return;
    try {
      setIsLoadingList(true);
      await driveService.createFolder(name, currentFolderId || undefined);
      await fetchFiles(currentFolderId || undefined);
    } catch (e: any) { 
      handleAuthError(e);
    }
    finally { setIsLoadingList(false); }
  };

  const navigateToFolder = (folder: DriveFile) => {
    const nextPath = [...navigationPath, { id: folder.id, name: folder.name }];
    setNavigationPath(nextPath);
    setCurrentFolderId(folder.id);
    fetchFiles(folder.id);
  };

  const jumpToPath = (index: number) => {
    const rootId = driveService.getAppFolderId();
    if (index === -1) {
      setNavigationPath([]);
      setCurrentFolderId(rootId);
      fetchFiles(rootId || undefined);
      return;
    }
    const newPath = navigationPath.slice(0, index + 1);
    const target = newPath[newPath.length - 1];
    setNavigationPath(newPath);
    setCurrentFolderId(target.id);
    fetchFiles(target.id);
  };

  const handleShare = async (fileId?: string) => {
    const targetId = fileId || activeFile?.id;
    if (!targetId) return;
    setIsSharingModalOpen(true);
    setShareUrl(null);
    setCopySuccess(false);
    const link = `${window.location.origin}${window.location.pathname}?view=excel&fileId=${targetId}`;
    try {
      await driveService.shareFilePublicly(targetId);
      setShareUrl(link);
    } catch (err) { setShareUrl(link); }
  };

  const handleDelete = async (fileId: string) => {
    if (!confirm(t.confirm_delete_file)) return;
    const oldFiles = [...files];
    setFiles(prev => prev.filter(f => f.id !== fileId));
    if (activeFile?.id === fileId) { setActiveFile(null); setActiveData(null); }
    try { 
      await driveService.deleteFile(fileId); 
    } catch (e) { 
      setFiles(oldFiles); 
      handleAuthError(e);
    }
  };

  const handleRename = async (fileId: string, currentName: string) => {
    const file = files.find(f => f.id === fileId);
    if (!file) return;
    const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
    let ext = "", base = currentName;
    if (!isFolder) {
      const lastDot = currentName.lastIndexOf('.');
      if (lastDot !== -1) { ext = currentName.substring(lastDot); base = currentName.substring(0, lastDot); }
    }
    const newName = prompt(isFolder ? t.folder_name_label : t.file_name_label, base);
    if (!newName || newName === base) return;
    const fullNew = newName + ext;
    try { 
      await driveService.renameFile(fileId, fullNew); 
      await fetchFiles(currentFolderId || undefined); 
      if(activeFile?.id === fileId) setActiveFile(prev => prev ? {...prev, name: fullNew} : null); 
    }
    catch (e) { 
      handleAuthError(e);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const openInDrive = (file: DriveFile | null) => {
    if (!file) return;
    const parentId = file.parents?.[0];
    if (parentId) {
      window.open(`https://drive.google.com/drive/folders/${parentId}`, '_blank');
    } else if (file.webViewLink) {
      window.open(file.webViewLink, '_blank');
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-slate-50/30 relative">
      {/* Overlay for mobile explorer */}
      {isLoggedIn && isMobileExplorerOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[55] md:hidden transition-opacity duration-300"
          onClick={() => setIsMobileExplorerOpen(false)}
        ></div>
      )}

      {/* Modal Sharing */}
      {isSharingModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsSharingModalOpen(false)}></div>
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md relative z-10 p-8 border border-slate-100 animate-in zoom-in">
            <div className="text-center space-y-4 mb-8">
              <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
              </div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">{t.sharing_title}</h2>
              <p className="text-slate-500 text-sm">{t.sharing_desc}</p>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">{t.short_url_label}</span>
                <div className="flex items-center space-x-2">
                  <input type="text" readOnly value={shareUrl || ""} className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-mono text-slate-600 truncate outline-none" />
                  <button onClick={() => copyToClipboard(shareUrl || "")} className={`p-2 rounded-xl transition-all ${copySuccess ? 'bg-green-100 text-green-600' : 'bg-white text-indigo-600 border border-slate-200'}`}>
                    {copySuccess ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg> : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>}
                  </button>
                </div>
              </div>
              <button onClick={() => setIsSharingModalOpen(false)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-800 transition-all active:scale-95">
                {t.btn_confirm}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal IAB Warning */}
      {showIABWarning && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowIABWarning(false)}></div>
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md relative z-10 p-8 border border-slate-100 animate-in zoom-in">
            <div className="text-center space-y-4 mb-8">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              </div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">{t.iab_warning_title}</h2>
              <p className="text-slate-500 text-sm">
                {t.iab_warning_desc}
              </p>
            </div>
            <div className="space-y-4">
              <a 
                href={getExternalBrowserUrl()} 
                target="_blank" 
                rel="noopener noreferrer"
                className="block w-full py-4 bg-indigo-600 text-white text-center rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-700 transition-all active:scale-95"
              >
                {t.btn_open_browser}
              </a>
              <button 
                onClick={() => setShowIABWarning(false)} 
                className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-200 transition-all"
              >
                {t.btn_close}
              </button>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center mb-2">{t.manual_guide_label}</p>
                <p className="text-[11px] text-slate-500 text-center">
                  {t.manual_guide_desc}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Explorer Sidebar */}
      {isLoggedIn && (
        <div className={`
          w-72 md:w-80 bg-white border-r border-slate-100 flex flex-col flex-shrink-0 
          fixed inset-y-0 left-0 z-[60] md:relative md:translate-x-0 transform transition-transform duration-300 ease-in-out
          ${isMobileExplorerOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex space-x-2">
            <label className="flex-1 bg-blue-600 text-white rounded-xl py-3 px-2 flex items-center justify-center space-x-1 cursor-pointer hover:bg-blue-700 shadow-md active:scale-95 font-black uppercase text-[10px] tracking-widest text-center">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
              <span className="truncate">{t.btn_upload_excel}</span>
              <input type="file" className="hidden" accept=".xlsx,.xls" onChange={handleUpload} disabled={isLoadingContent} />
            </label>
            <button onClick={handleCreateFolder} className="flex-1 bg-white border border-slate-200 text-slate-700 rounded-xl py-3 px-2 flex items-center justify-center space-x-1 hover:bg-slate-50 shadow-sm active:scale-95 font-black uppercase text-[10px] tracking-widest text-center">
               <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2-2H5a2 2 0 01-2-2z" /></svg>
               <span className="truncate">{t.btn_create_folder}</span>
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
            {userInfo && (
              <div className="px-4 py-3 mb-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex items-center space-x-3">
                {userInfo.picture ? (
                  <img src={userInfo.picture} className="w-8 h-8 rounded-full border border-white shadow-sm" alt="profile" />
                ) : (
                  <div className="w-8 h-8 bg-indigo-200 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xs">
                    {userInfo.name?.[0] || 'U'}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest truncate">{userInfo.name}</p>
                  <p className="text-[9px] text-indigo-400 truncate">{userInfo.email}</p>
                </div>
                <button onClick={() => driveService.logout()} className="p-1.5 text-slate-400 hover:text-red-500 transition-colors" title={t.btn_logout}>
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                </button>
              </div>
            )}

            <div className="px-2 mb-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.file_list_title}</h3>
                <button onClick={() => fetchFiles(currentFolderId || undefined)} className="text-slate-400 hover:text-indigo-600 transition-colors">
                  <svg className={`w-3.5 h-3.5 ${isLoadingList ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                </button>
              </div>
              <nav className="flex flex-wrap items-center bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-[10px] font-bold text-slate-500 leading-tight">
                <button onClick={() => jumpToPath(-1)} className={`hover:text-indigo-600 transition-colors ${navigationPath.length === 0 ? 'text-indigo-600 font-black' : ''}`}>{t.breadcrumb_home}</button>
                {navigationPath.map((node, idx) => (
                  <React.Fragment key={node.id}>
                    <span className="mx-1.5 text-slate-300 font-light">/</span>
                    <button onClick={() => jumpToPath(idx)} className={`hover:text-indigo-600 transition-colors truncate max-w-[80px] ${idx === navigationPath.length - 1 ? 'text-indigo-600 font-black' : ''}`}>{node.name}</button>
                  </React.Fragment>
                ))}
              </nav>
            </div>

            {isLoadingList && files.length === 0 && <div className="text-center py-10 animate-pulse text-slate-400 font-bold text-xs">{t.loading_files}</div>}
            
            <div className="space-y-1.5 pb-20 md:pb-0">
              {files.map(file => {
                const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                return (
                  <div key={file.id} onClick={() => isFolder ? navigateToFolder(file) : loadFile(file.id)} className={`p-3 rounded-2xl border transition-all cursor-pointer group relative ${activeFile?.id === file.id ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-slate-50 hover:border-slate-200'}`}>
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isFolder ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'}`}>
                        {isFolder ? <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" /></svg> : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800 truncate">{file.name}</p>
                        <p className="text-[9px] text-slate-400">{file.modifiedTime ? new Date(file.modifiedTime).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    </div>
                    <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 invisible group-hover:visible pointer-events-none group-hover:pointer-events-auto transition-all">
                      <button onClick={(e) => { e.stopPropagation(); openInDrive(file); }} className="p-1.5 bg-white shadow-sm border border-slate-100 rounded-lg text-slate-600 hover:bg-slate-50" title={t.btn_open_drive}>
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      </button>
                      {!isFolder && <button onClick={(e) => { e.stopPropagation(); handleShare(file.id); }} className="p-1.5 bg-white shadow-sm border border-slate-100 rounded-lg text-amber-600 hover:bg-amber-50"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg></button>}
                      <button onClick={(e) => { e.stopPropagation(); handleRename(file.id, file.name); }} className="p-1.5 bg-white shadow-sm border border-slate-100 rounded-lg text-blue-600 hover:bg-blue-50"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(file.id); }} className="p-1.5 bg-white shadow-sm border border-slate-100 rounded-lg text-red-600 hover:bg-red-50"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                    </div>
                  </div>
                );
              })}
              {files.length === 0 && !isLoadingList && <div className="text-center py-10 text-slate-400 font-bold text-[10px] uppercase tracking-widest">{t.no_files}</div>}
            </div>
          </div>
          
          <div className="p-4 border-t border-slate-50 md:hidden">
            <button 
              onClick={() => setIsMobileExplorerOpen(false)}
              className="w-full py-3 bg-slate-100 text-slate-600 rounded-xl font-black uppercase text-[10px] tracking-widest"
            >
              {t.btn_confirm}
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
        {/* Toggle Explorer Button for Mobile */}
        {isLoggedIn && !isMobileExplorerOpen && (
          <button 
            onClick={() => setIsMobileExplorerOpen(true)}
            className="md:hidden fixed bottom-4 left-4 z-40 bg-indigo-600 text-white p-3 rounded-2xl shadow-2xl flex items-center space-x-2 animate-bounce hover:animate-none transition-all active:scale-90"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
            <span className="text-[10px] font-black uppercase tracking-widest pr-1">{t.btn_toggle_explorer}</span>
          </button>
        )}

        {!isLoggedIn ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-10 text-center animate-in fade-in">
             <div className="max-w-md">
                <div className="w-16 h-16 md:w-24 md:h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 text-slate-300">
                    <svg className="w-8 h-8 md:w-12 md:h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                </div>
                <h2 className="text-lg md:text-xl font-black text-slate-800 mb-1 md:mb-2 uppercase tracking-tight">{t.excel_title}</h2>
                <p className="text-slate-500 text-xs md:text-sm mb-6 md:mb-8">{t.excel_desc}</p>
                <button onClick={handleLogin} className="bg-indigo-600 text-white px-6 py-3 md:px-8 md:py-4 rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-200">
                  {t.btn_login_google}
                </button>
             </div>
          </div>
        ) : isLoadingContent ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="font-black text-[10px] uppercase tracking-widest text-indigo-600 animate-pulse">{t.loading_files}</p>
          </div>
        ) : activeData ? (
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
              headerActions={
                <div className="flex flex-wrap items-center gap-2">
                  <input type="file" ref={updateFileInputRef} className="hidden" accept=".xlsx,.xls" onChange={handleUpdateFile} />
                  <button onClick={() => updateFileInputRef.current?.click()} className="w-full sm:w-auto px-5 py-3 bg-blue-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-sm active:scale-95 flex items-center justify-center space-x-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    <span>{t.btn_update}</span>
                  </button>
                    <button onClick={() => openInDrive(activeFile)} className="w-full sm:w-auto px-5 py-3 bg-slate-800 text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-sm active:scale-95 flex items-center justify-center space-x-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                      <span>{t.btn_open_drive}</span>
                    </button>
                  <button onClick={() => handleShare()} className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-sm active:scale-95 flex items-center justify-center space-x-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                    <span>{t.btn_share}</span>
                  </button>
                </div>
              }
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-10 text-center animate-in fade-in">
              <div className="max-w-md">
                  <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                      <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                  </div>
                  <h2 className="text-xl font-black text-slate-800 mb-2 uppercase tracking-tight">{t.file_list_title}</h2>
                  <p className="text-slate-500 text-sm mb-6">{t.no_files}</p>
                  <button 
                    onClick={() => setIsMobileExplorerOpen(true)}
                    className="md:hidden bg-slate-800 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest"
                  >
                    {t.btn_toggle_explorer}
                  </button>
              </div>
          </div>
        )}
      </div>
    </div>
  );
};
