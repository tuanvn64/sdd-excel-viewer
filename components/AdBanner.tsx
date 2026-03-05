
import React, { useEffect } from 'react';

export const AdBanner = ({ client, t }: { client: string, t: any }) => {
  useEffect(() => {
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      // Silent catch for ad-blockers
    }
  }, []);

  return (
    <div className="w-full flex justify-center py-6 bg-gray-50 border-t border-gray-100 overflow-hidden min-h-[100px] mt-10">
      <div className="w-full max-w-[1200px] text-center">
        <span className="text-[10px] text-gray-400 uppercase block mb-2 font-bold tracking-widest">{t.ad_label}</span>
        <ins className="adsbygoogle"
             style={{ display: 'block' }}
             data-ad-client={client}
             data-ad-format="auto"
             data-full-width-responsive="true"></ins>
      </div>
    </div>
  );
};
