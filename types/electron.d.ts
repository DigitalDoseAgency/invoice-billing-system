export interface ElectronAPI {
  platform: string;
  showOpenDialog: (options: any) => Promise<any>;
  showSaveDialog: (options: any) => Promise<any>;
  writeFile: (filePath: string, data: string) => Promise<{ success: boolean; error?: string }>;
  readFile: (filePath: string) => Promise<{ success: boolean; data?: string; error?: string }>;
  saveAsPDF: (filePath: string, options?: any) => Promise<{ success: boolean; error?: string }>;
  printWindow: () => Promise<{ success: boolean; error?: string }>;
  showNotification: (title: string, body: string) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
