
import React, { useState, useEffect } from 'react';
import { ExcelManagementPage } from './ExcelManagementPage';
import { SharedExcelPage } from './SharedExcelPage';

interface ExcelViewerPageProps {
  t: any;
  lang: string;
}

export const ExcelViewerPage = ({ t, lang }: ExcelViewerPageProps) => {
  const [urlParams, setUrlParams] = useState(new URLSearchParams(window.location.search));

  useEffect(() => {
    const handleUrlChange = () => {
      setUrlParams(new URLSearchParams(window.location.search));
    };
    
    window.addEventListener('popstate', handleUrlChange);
    // Bắt cả các thay đổi từ pushState cục bộ
    const originalPushState = window.history.pushState;
    window.history.pushState = function(...args) {
      originalPushState.apply(this, args);
      handleUrlChange();
    };

    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.history.pushState = originalPushState;
    };
  }, []);

  const fileId = urlParams.get('fileId');
  const view = urlParams.get('view');

  const handleGoToMyFiles = () => {
    // Xóa query params để App.tsx và Component này nhận diện quay về mode quản lý
    window.history.pushState({}, '', window.location.pathname);
  };

  // Nếu có đủ tham số share, hiện trang Shared
  if (view === 'excel' && fileId) {
    return (
      <SharedExcelPage 
        fileId={fileId} 
        t={t} 
        lang={lang}
        onGoToMyFiles={handleGoToMyFiles} 
      />
    );
  }

  // Nếu không, mặc định hiện trang quản lý (đã bao gồm login check)
  return (
    <ExcelManagementPage t={t} lang={lang} />
  );
};
