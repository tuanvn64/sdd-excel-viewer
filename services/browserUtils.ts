
export const isInAppBrowser = () => {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || navigator.vendor || (window as any).opera;
  return (
    ua.indexOf('FBAN') > -1 || 
    ua.indexOf('FBAV') > -1 || 
    ua.indexOf('Messenger') > -1 || 
    ua.indexOf('Zalo') > -1 ||
    ua.indexOf('Instagram') > -1 ||
    ua.indexOf('Line') > -1
  );
};

export const getExternalBrowserUrl = () => {
  const url = window.location.href;
  const ua = navigator.userAgent.toLowerCase();
  
  if (ua.indexOf('android') > -1) {
    // Android: Try to force Chrome
    return `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`;
  }
  
  // iOS or others: No reliable way to force, just return the URL
  return url;
};
