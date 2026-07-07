import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Notification,
} from "electron/main";
import * as path from "node:path";
import * as fs from "fs/promises";
import { createServer } from "http";
import next from "next";
import log from "electron-log";
import { autoUpdater } from "electron-updater";

// Configure electron-log
Object.assign(console, log.functions);

process.on("uncaughtException", (error) => {
  log.error("CRITICAL: Global Uncaught Exception:", error);
  dialog.showErrorBox(
    "Application Startup Error",
    `A critical exception occurred: ${error.message}\n\nStack:\n${error.stack}`,
  );
});

process.on("unhandledRejection", (reason, promise) => {
  log.error("CRITICAL: Global Unhandled Promise Rejection at:", promise, "reason:", reason);
});

const isDev = !app.isPackaged;
log.info(`=== Application Startup ===`);
log.info(`Environment Mode: ${isDev ? "Development" : "Production"}`);
log.info(`Log file path: ${log.transports.file.getFile().path}`);

autoUpdater.logger = log;

// Cache the production server URL to prevent duplicate servers
let nextServerUrl: string | null = null;
let serverInitPromise: Promise<string> | null = null;

async function getNextServerUrl(): Promise<string> {
  if (isDev) {
    return "http://localhost:3000";
  }
  if (nextServerUrl) return nextServerUrl;
  if (serverInitPromise) return serverInitPromise;

  serverInitPromise = (async () => {
    const nextAppPath = path.resolve(__dirname, "..");
    process.chdir(nextAppPath);

    const nextApp = next({
      dev: false,
      dir: ".",
      customServer: true,
    });
    const handle = nextApp.getRequestHandler();
    
    log.info("Preparing Next.js Production Server...");
    await nextApp.prepare();

    return new Promise<string>((resolve, reject) => {
      const server = createServer((req, res) => {
        handle(req, res);
      });

      server.listen(0, "localhost", () => {
        const address = server.address();
        const port = typeof address === "string" ? 3000 : address?.port;
        const url = `http://localhost:${port}`;
        log.info(`Next.js Production Server started on port ${port}`);
        
        // Handle server cleanup on exit
        app.on("before-quit", () => {
          server.close();
        });

        nextServerUrl = url;
        resolve(url);
      });

      server.on("error", (err) => {
        log.error("Next.js local server error:", err);
        reject(err);
      });
    });
  })();

  return serverInitPromise;
}

async function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  try {
    const url = await getNextServerUrl();
    await mainWindow.loadURL(url);

    if (isDev) {
      mainWindow.webContents.openDevTools();
    } else {
      mainWindow.once("ready-to-show", () => {
        autoUpdater.checkForUpdatesAndNotify().catch((err) => {
          log.error("Failed to check for updates:", err);
        });
      });
    }
  } catch (err: any) {
    log.error("Failed to initialize window URL:", err);
    dialog.showErrorBox(
      "Application Startup Error",
      `Failed to launch the local database engine and frontend: ${err.message}`,
    );
  }
}

// Setup IPC handlers globally once
function setupIpcHandlers() {
  // 1. Show Open File Dialog
  ipcMain.handle("dialog:showOpen", async (event, options) => {
    const win = BrowserWindow.fromWebContents(event.sender) || undefined;
    return await dialog.showOpenDialog(win!, options);
  });

  // 2. Show Save File Dialog
  ipcMain.handle("dialog:showSave", async (event, options) => {
    const win = BrowserWindow.fromWebContents(event.sender) || undefined;
    return await dialog.showSaveDialog(win!, options);
  });

  // 3. Write content to local file system
  ipcMain.handle("fs:writeFile", async (event, filePath, data) => {
    try {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, data, "utf8");
      return { success: true };
    } catch (error: any) {
      log.error("FS Write Error:", error);
      return { success: false, error: error.message };
    }
  });

  // 4. Read content from local file system
  ipcMain.handle("fs:readFile", async (event, filePath) => {
    try {
      const data = await fs.readFile(filePath, "utf8");
      return { success: true, data };
    } catch (error: any) {
      log.error("FS Read Error:", error);
      return { success: false, error: error.message };
    }
  });

  // 5. Generate PDF from web content
  ipcMain.handle("print:pdf", async (event, filePath, options = {}) => {
    try {
      const win = BrowserWindow.fromWebContents(event.sender);
      if (!win) throw new Error("Window not found for PDF export");
      const pdfOptions = {
        printBackground: true,
        margins: { marginType: "default" as const },
        ...options,
      };
      const buffer = await win.webContents.printToPDF(pdfOptions);
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, buffer);
      return { success: true };
    } catch (error: any) {
      log.error("PDF Export Error:", error);
      return { success: false, error: error.message };
    }
  });

  // 6. Trigger Native Print Dialog
  ipcMain.handle("print:window", async (event) => {
    try {
      const win = BrowserWindow.fromWebContents(event.sender);
      if (!win) throw new Error("Window not found for print dialog");
      win.webContents.print({ silent: false, printBackground: true });
      return { success: true };
    } catch (error: any) {
      log.error("Print Error:", error);
      return { success: false, error: error.message };
    }
  });

  // 7. Show Native Notification
  ipcMain.on("app:notification", (event, title, body) => {
    if (Notification.isSupported()) {
      new Notification({ title, body }).show();
    }
  });
}

// Register IPC handlers once on startup
setupIpcHandlers();

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
