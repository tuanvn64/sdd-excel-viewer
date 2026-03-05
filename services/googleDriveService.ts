
import { DriveFile } from '../types';

const CLIENT_ID: string = '244812518154-5kllhnbcllkkfgsnar2j3gd53itl3n2k.apps.googleusercontent.com'; 
const SCOPES = 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.profile';
const APP_FOLDER_NAME = '123Tools_Shared';

class GoogleDriveService {
  private accessToken: string | null = null;
  private tokenClient: any = null;
  private initPromise: Promise<void> | null = null;
  private appFolderId: string | null = null;
  private expiresAt: number = 0;
  private userInfo: any = null;

  constructor() {
    this.accessToken = localStorage.getItem('google_access_token');
    this.appFolderId = localStorage.getItem('google_app_folder_id');
    const savedExpiresAt = localStorage.getItem('google_token_expires_at');
    this.expiresAt = savedExpiresAt ? parseInt(savedExpiresAt, 10) : 0;
    
    const savedUserInfo = localStorage.getItem('google_user_info');
    if (savedUserInfo) {
      try {
        this.userInfo = JSON.parse(savedUserInfo);
      } catch (e) {
        this.userInfo = null;
      }
    }
  }

  public getAppFolderName(): string {
    return APP_FOLDER_NAME;
  }

  public initGIS(): Promise<void> {
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined') return resolve();
      
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        try {
          if (!(window as any).google?.accounts?.oauth2) {
            reject(new Error('Google GIS library not loaded correctly'));
            return;
          }

          this.tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
            client_id: CLIENT_ID,
            scope: SCOPES,
            callback: (response: any) => {
              if (response.error !== undefined) {
                console.error('Google Auth Error:', response);
                return;
              }
              this.accessToken = response.access_token;
              const expiresIn = response.expires_in || 3600;
              this.expiresAt = Date.now() + (expiresIn * 1000);
              
              localStorage.setItem('google_access_token', this.accessToken!);
              localStorage.setItem('google_token_expires_at', this.expiresAt.toString());
              
              // Sau khi có token, cập nhật lại userInfo
              this.getUserInfo(true).then(() => {
                window.dispatchEvent(new Event('google-auth-change'));
              });
            },
          });
          resolve();
        } catch (err) {
          reject(err);
        }
      };
      script.onerror = () => reject(new Error('Failed to load Google GIS script'));
      document.body.appendChild(script);
    });

    return this.initPromise;
  }

  public login(): void {
    if (this.tokenClient) {
      this.tokenClient.requestAccessToken({ prompt: '' }); // Để Google tự quyết định có hiện prompt hay không
    } else {
      this.initGIS().then(() => {
        if (this.tokenClient) this.tokenClient.requestAccessToken({ prompt: '' });
      });
    }
  }

  public logout(): void {
    // Chỉ thực hiện logout khi người dùng chủ động nhấn
    if (this.accessToken) {
      (window as any).google?.accounts?.oauth2?.revoke(this.accessToken, () => {});
    }
    this.accessToken = null;
    this.appFolderId = null;
    this.expiresAt = 0;
    this.userInfo = null;
    localStorage.removeItem('google_access_token');
    localStorage.removeItem('google_app_folder_id');
    localStorage.removeItem('google_token_expires_at');
    localStorage.removeItem('google_user_info');
    window.dispatchEvent(new Event('google-auth-change'));
  }

  /**
   * Trả về true nếu người dùng ĐÃ TỪNG đăng nhập.
   * Không tự động logout nếu token hết hạn để duy trì UI.
   */
  public isLoggedIn(): boolean {
    return !!this.accessToken; 
  }

  /**
   * Kiểm tra xem token hiện tại còn hiệu lực thực tế hay không
   */
  public isTokenValid(): boolean {
    return !!this.accessToken && Date.now() < (this.expiresAt - 60000);
  }

  public getAppFolderId(): string | null {
    return this.appFolderId;
  }

  private async fetchWithAuth(url: string, options: RequestInit = {}) {
    // Nếu token hết hạn nhưng vẫn có accessToken trong storage, 
    // chúng ta vẫn cố gắng gửi request hoặc ném lỗi để UI xử lý re-auth, 
    // TUYỆT ĐỐI không gọi this.logout() ở đây.

    const apiKey = process.env.API_KEY;
    
    if (this.accessToken) {
      try {
        const urlObj = new URL(url);
        urlObj.searchParams.set('supportsAllDrives', 'true');
        
        const res = await fetch(urlObj.toString(), {
          ...options,
          headers: {
            ...options.headers,
            Authorization: `Bearer ${this.accessToken}`,
          },
        });

        if (res.ok) return res;
        
        // Nếu lỗi 401 (Unauthorized), ném lỗi để phía gọi (Component) biết và yêu cầu login lại
        if (res.status === 401) {
          throw Object.assign(new Error('Session expired, please re-authenticate'), { status: 401 });
        }
        
        throw Object.assign(new Error(`API Error ${res.status}`), { status: res.status });
      } catch (e: any) {
        throw e;
      }
    } else if (apiKey) {
      const urlObj = new URL(url);
      urlObj.searchParams.set('key', apiKey);
      urlObj.searchParams.set('supportsAllDrives', 'true');
      
      const res = await fetch(urlObj.toString(), options);
      if (res.ok) return res;
      throw Object.assign(new Error(`API Key Error ${res.status}`), { status: res.status });
    }

    throw new Error('Unauthorized');
  }

  public async getFileMetadata(fileId: string): Promise<DriveFile> {
    const fields = 'id,name,mimeType,modifiedTime,parents,webViewLink';
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}?fields=${fields}`;
    const res = await this.fetchWithAuth(url);
    return await res.json();
  }

  public async downloadFile(fileId: string, mimeType?: string): Promise<ArrayBuffer> {
    const isGoogleSheet = mimeType === 'application/vnd.google-apps.spreadsheet';
    
    if (this.accessToken && !isGoogleSheet) {
      try {
        const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
        const res = await this.fetchWithAuth(url);
        if (res.ok) return await res.arrayBuffer();
      } catch (e) {}
    }

    const downloadUrls = [];
    if (isGoogleSheet) {
      downloadUrls.push(`https://docs.google.com/spreadsheets/d/${fileId}/export?format=xlsx`);
    } else {
      downloadUrls.push(`https://drive.google.com/uc?export=download&id=${fileId}`);
    }

    for (const url of downloadUrls) {
      try {
        const res = await fetch(url);
        if (res.ok) return await res.arrayBuffer();
      } catch (e) {}
    }

    const finalUrl = isGoogleSheet 
      ? `https://drive.google.com/uc?export=download&id=${fileId}`
      : `https://docs.google.com/spreadsheets/d/${fileId}/export?format=xlsx`;
    
    const finalRes = await fetch(finalUrl);
    if (finalRes.ok) return await finalRes.arrayBuffer();

    throw new Error("Could not download file. Please ensure it's shared publicly.");
  }

  public async ensureAppFolder(): Promise<string> {
    if (this.appFolderId) {
      try {
        await this.fetchWithAuth(`https://www.googleapis.com/drive/v3/files/${this.appFolderId}?fields=id,trashed`);
        return this.appFolderId;
      } catch (e) {
        // Nếu lỗi 401 thì ném ra để UI xử lý re-login
        if ((e as any).status === 401) throw e;
        this.appFolderId = null;
      }
    }
    
    if (!this.isLoggedIn()) throw Object.assign(new Error('Login required'), { status: 401 });

    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=name='${APP_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false&spaces=drive`;
    const searchRes = await this.fetchWithAuth(searchUrl);
    const searchData = await searchRes.json();

    let folderId = '';
    if (searchData.files && searchData.files.length > 0) {
      folderId = searchData.files[0].id;
    } else {
      const createUrl = 'https://www.googleapis.com/drive/v3/files';
      const createRes = await this.fetchWithAuth(createUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: APP_FOLDER_NAME,
          mimeType: 'application/vnd.google-apps.folder',
          parents: ['root']
        })
      });
      const createData = await createRes.json();
      folderId = createData.id;
    }

    await this.shareFilePublicly(folderId);
    this.appFolderId = folderId;
    localStorage.setItem('google_app_folder_id', folderId);
    return folderId;
  }

  public async listFiles(targetFolderId?: string): Promise<DriveFile[]> {
    let folderId = targetFolderId;
    if (!folderId && !this.isLoggedIn()) return [];
    
    try {
      if (!folderId) {
        folderId = await this.ensureAppFolder();
      }
      
      const fields = "files(id,name,mimeType,modifiedTime,parents,webViewLink)";
      const query = `'${folderId}' in parents and trashed=false`;
      const url = `https://www.googleapis.com/drive/v3/files?fields=${fields}&orderBy=folder,modifiedTime desc&q=${encodeURIComponent(query)}`;
      
      const res = await this.fetchWithAuth(url);
      const data = await res.json();
      return data.files || [];
    } catch (e) {
      // Nếu hết hạn token, lỗi sẽ được ném lên để UI gọi login()
      if ((e as any).status === 401) throw e;
      console.error("List files error:", e);
      return [];
    }
  }

  public async createFolder(name: string, parentId?: string): Promise<DriveFile> {
    const targetParentId = parentId || await this.ensureAppFolder();
    const url = 'https://www.googleapis.com/drive/v3/files';
    const res = await this.fetchWithAuth(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [targetParentId]
      })
    });
    const data = await res.json();
    await this.shareFilePublicly(data.id);
    return data;
  }

  public async uploadFile(file: File, customName?: string, parentId?: string): Promise<DriveFile> {
    const targetParentId = parentId || await this.ensureAppFolder();
    
    let finalName = customName || file.name;
    const lastDotIndex = file.name.lastIndexOf('.');
    const originalExtension = lastDotIndex !== -1 ? file.name.substring(lastDotIndex).toLowerCase() : "";

    if (originalExtension && !finalName.toLowerCase().endsWith(originalExtension)) {
      finalName += originalExtension;
    }

    const metadata = {
      name: finalName,
      mimeType: file.type || 'application/octet-stream',
      parents: [targetParentId]
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', file);

    const url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType';
    const res = await this.fetchWithAuth(url, { method: 'POST', body: form });
    const data = await res.json();
    
    await this.shareFilePublicly(data.id);
    return data;
  }

  public async updateFile(fileId: string, file: File): Promise<void> {
    const url = `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`;
    
    await this.fetchWithAuth(url, { 
      method: 'PATCH', 
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file 
    });
    await this.shareFilePublicly(fileId);
  }

  public async renameFile(fileId: string, newName: string): Promise<void> {
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}`;
    await this.fetchWithAuth(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName }),
    });
  }

  public async deleteFile(fileId: string): Promise<void> {
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}`;
    await this.fetchWithAuth(url, { method: 'DELETE' });
  }

  public async getUserInfo(forceRefresh = false): Promise<any> {
    if (!this.accessToken) return null;
    if (this.userInfo && !forceRefresh) return this.userInfo;

    try {
      const res = await this.fetchWithAuth('https://www.googleapis.com/oauth2/v3/userinfo');
      const data = await res.json();
      this.userInfo = data;
      localStorage.setItem('google_user_info', JSON.stringify(data));
      return data;
    } catch (e) {
      return this.userInfo; // Trả về thông tin cũ nếu không thể fetch mới
    }
  }

  public async shareFilePublicly(fileId: string): Promise<void> {
    if (!this.accessToken) return;
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}/permissions`;
    try {
      await this.fetchWithAuth(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'reader',
          type: 'anyone',
        }),
      });
    } catch (e) {
      console.warn("Share failed:", e);
    }
  }
}

export const driveService = new GoogleDriveService();
