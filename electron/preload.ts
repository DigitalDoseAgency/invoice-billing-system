import { contextBridge, ipcRenderer } from "electron";

// Securely expose APIs to the renderer (React frontend)
// This will inject a window.electronAPI object into the frontend code.
// We strictly define the allowed channels and parameters.
contextBridge.exposeInMainWorld("electronAPI", {
  platform: process.platform,

  // Native Dialogs
  showOpenDialog: (options: any) => ipcRenderer.invoke("dialog:showOpen", options),
  showSaveDialog: (options: any) => ipcRenderer.invoke("dialog:showSave", options),

  // File System Access
  writeFile: (filePath: string, data: string) => ipcRenderer.invoke("fs:writeFile", filePath, data),
  readFile: (filePath: string) => ipcRenderer.invoke("fs:readFile", filePath),

  // Printing & PDF Generation
  saveAsPDF: (filePath: string, options?: any) => ipcRenderer.invoke("print:pdf", filePath, options),
  printWindow: () => ipcRenderer.invoke("print:window"),

  // Native Desktop Notifications
  showNotification: (title: string, body: string) => ipcRenderer.send("app:notification", title, body),
});
