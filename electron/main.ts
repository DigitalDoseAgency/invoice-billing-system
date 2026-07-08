import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Notification,
  nativeImage,
} from "electron";
import * as path from "node:path";
import * as fs from "fs/promises";
import * as fsDirect from "node:fs";
import log from "electron-log";
import { createServer } from "http";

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
  log.error(
    "CRITICAL: Global Unhandled Promise Rejection at:",
    promise,
    "reason:",
    reason,
  );
});

const isDev = !app.isPackaged;
log.info(`=== Application Startup ===`);
log.info(`Environment Mode: ${isDev ? "Development" : "Production"}`);
log.info(`Log file path: ${log.transports.file.getFile().path}`);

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

    const next = require("next");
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

let mainWindow: BrowserWindow | null = null;
let splashWindow: BrowserWindow | null = null;
let fadeInterval: NodeJS.Timeout | null = null;
let splashStartTime = Date.now();
const MIN_SPLASH_TIME = 8000; // Minimum splash screen duration in milliseconds (8 seconds)

const appIconPath = path.join(
  __dirname,
  "..",
  "public",
  process.platform === "win32" ? "icon.ico" : "icon.png",
);

log.info("App icon path:", appIconPath);
const iconExists = fsDirect.existsSync(appIconPath);
log.info("App icon exists:", iconExists);

let appIcon = iconExists ? nativeImage.createFromPath(appIconPath) : null;
if (!appIcon || appIcon.isEmpty()) {
  const fallbackPath = path.join(__dirname, "..", "public", "icon.png");
  log.info("App icon failed to load or is empty, using fallback png:", fallbackPath);
  appIcon = nativeImage.createFromPath(fallbackPath);
}

async function getLogoBase64(): Promise<string> {
  try {
    const logoPath = path.resolve(__dirname, "..", "public", "icon.png");
    const buffer = await fs.readFile(logoPath);
    return `data:image/png;base64,${buffer.toString("base64")}`;
  } catch (error) {
    log.warn("Could not load icon.png for splash screen:", error);
    return "";
  }
}

function getSplashHtml(logoDataUrl: string): string {
  const logoHtml = `<img class="logo" src="${logoDataUrl}" alt="Invoice Generator Logo" />`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Loading...</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
    
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 0;
      width: 100vw;
      height: 100vh;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      overflow: hidden;
      border-radius: 16px;
      border: 1px solid rgba(0, 0, 0, 0.08);
      color: #1f2937;
      font-family: 'Outfit', sans-serif;
      -webkit-app-region: drag;
      user-select: none;
    }

    .container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .logo-wrapper {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      margin-bottom: 28px;
      animation: float 4s ease-in-out infinite;
    }

    .logo-glow {
      position: absolute;
      width: 140px;
      height: 140px;
      background: radial-gradient(circle, rgba(239, 68, 68, 0.12) 0%, rgba(239, 68, 68, 0) 70%);
      filter: blur(10px);
      z-index: 1;
    }

    .logo {
      width: 120px;
      height: 120px;
      object-fit: contain;
      z-index: 2;
      filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.08));
    }

    .fallback-logo {
      font-size: 36px;
      font-weight: 700;
      background: linear-gradient(135deg, #111827 0%, #ef4444 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      letter-spacing: -0.02em;
      z-index: 2;
      filter: drop-shadow(0 4px 12px rgba(239, 68, 68, 0.15));
    }

    .app-name {
      font-size: 22px;
      font-weight: 600;
      margin: 0;
      color: #111827;
      letter-spacing: -0.01em;
      background: linear-gradient(to right, #0f172a 60%, #334155 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      text-shadow: 0 1px 2px rgba(0,0,0,0.05);
    }

    .company-name {
      font-size: 11px;
      color: #ef4444;
      margin-top: 4px;
      font-weight: 600;
      letter-spacing: 0.15em;
      text-transform: uppercase;
    }

    .progress-track {
      width: 260px;
      height: 4px;
      background: #f3f4f6;
      border-radius: 999px;
      margin-top: 36px;
      overflow: hidden;
      position: relative;
      box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
    }

    .progress-fill {
      width: 100px;
      height: 100%;
      background: linear-gradient(90deg, #ef4444, #f87171, #ef4444);
      border-radius: 999px;
      position: absolute;
      animation: shimmer 2s infinite ease-in-out;
      box-shadow: 0 0 8px rgba(239, 68, 68, 0.4);
    }

    .loading-status {
      font-size: 12px;
      color: #6b7280;
      margin-top: 14px;
      font-weight: 400;
      letter-spacing: 0.02em;
      animation: pulse 1.8s infinite ease-in-out;
    }
      .creator-credit {
      font-size: 15px;
      color: #111111;
      margin-top: 18px;
      font-weight: 500;
      letter-spacing: 0.05em;
    }

    @keyframes shimmer {
      0% { left: -100px; }
      100% { left: 260px; }
    }

    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-6px); }
    }

    @keyframes pulse {
      0%, 100% { opacity: 0.5; }
      50% { opacity: 1; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo-wrapper">
      <div class="logo-glow"></div>
      ${logoHtml}
    </div>
    <div class="app-name">Invoice Biling System</div>
    <div class="company-name">DigitalDose Agency</div>
    <div class="progress-track">
      <div class="progress-fill"></div>
    </div>
    <div class="loading-status">Initializing application...</div>
     <div class="creator-credit">By Madose media pvt. ltd.</div>
  </div>
</body>
</html>
  `;
}
async function createSplashWindow() {
  splashStartTime = Date.now();
  splashWindow = new BrowserWindow({
    width: 500,
    height: 350,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    center: true,
    show: false,
    icon: appIcon || undefined,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  splashWindow.on("closed", () => {
    splashWindow = null;
    if (fadeInterval) {
      clearInterval(fadeInterval);
      fadeInterval = null;
    }
  });

  const logoBase64 = await getLogoBase64();
  const htmlContent = getSplashHtml(logoBase64);

  splashWindow.loadURL(
    "data:text/html;charset=utf-8," + encodeURIComponent(htmlContent),
  );

  splashWindow.once("ready-to-show", () => {
    if (splashWindow) {
      splashWindow.show();
    }
  });
}

function showMainAndCloseSplash() {
  if (!mainWindow) return;

  mainWindow.show();
  mainWindow.focus();

  if (splashWindow && !splashWindow.isDestroyed()) {
    let opacity = 1.0;
    fadeInterval = setInterval(() => {
      if (!splashWindow || splashWindow.isDestroyed()) {
        if (fadeInterval) {
          clearInterval(fadeInterval);
          fadeInterval = null;
        }
        return;
      }
      opacity -= 0.1;
      if (opacity <= 0) {
        if (fadeInterval) {
          clearInterval(fadeInterval);
          fadeInterval = null;
        }
        splashWindow.destroy();
        splashWindow = null;
      } else {
        splashWindow.setOpacity(opacity);
      }
    }, 20);
  }
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 1000,
    show: false, // Start hidden to prevent white flash
    icon: appIcon || undefined,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  try {
    mainWindow.once("ready-to-show", () => {
      const elapsedTime = Date.now() - splashStartTime;
      const remainingTime = Math.max(0, MIN_SPLASH_TIME - elapsedTime);

      log.info(
        `Main window ready-to-show. Elapsed time: ${elapsedTime}ms. Remaining splash time: ${remainingTime}ms.`,
      );

      setTimeout(() => {
        if (!isDev) {
          try {
            const { autoUpdater } = require("electron-updater");
            autoUpdater.logger = log;
            autoUpdater.checkForUpdatesAndNotify().catch((err: any) => {
              log.error("Failed to check for updates:", err);
            });
          } catch (updateErr) {
            log.error("Failed to initialize auto-updater:", updateErr);
          }
        }
        showMainAndCloseSplash();
      }, remainingTime);
    });

    const url = await getNextServerUrl();

    // Load URL with a retry mechanism to handle local server startup delays
    let loadSuccess = false;
    const maxRetries = 10;
    const retryInterval = 1000; // 1 second

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      const currentUrl =
        attempt % 2 === 0 ? url.replace("localhost", "127.0.0.1") : url;
      try {
        log.info(
          `Loading window URL (Attempt ${attempt}/${maxRetries}): ${currentUrl}`,
        );
        await mainWindow.loadURL(currentUrl);
        loadSuccess = true;
        break;
      } catch (loadErr: any) {
        log.warn(
          `Attempt ${attempt} failed to load URL (Attempt ${attempt}/${maxRetries}): ${loadErr.message}`,
        );
        if (attempt === maxRetries) {
          throw loadErr;
        }
        await new Promise((resolve) => setTimeout(resolve, retryInterval));
      }
    }

    if (isDev) {
      mainWindow.webContents.openDevTools();
    }
  } catch (err: any) {
    log.error("Failed to initialize window URL:", err);
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.destroy();
      splashWindow = null;
    }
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

// Check for single instance lock
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  log.warn(
    "Another instance of the application is already running. Quitting duplicate instance.",
  );
  app.quit();
} else {
  app.on("second-instance", () => {
    // Focus the existing window
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  // Register IPC handlers once on startup
  setupIpcHandlers();

  // Periodically log memory usage in development mode to monitor leaks
  if (isDev) {
    setInterval(async () => {
      try {
        const memoryInfo = await process.getProcessMemoryInfo();
        log.debug(
          `[Memory Monitor] private: ${(memoryInfo.private / 1024).toFixed(2)}MB, ` +
            `residentSet: ${(memoryInfo.residentSet / 1024).toFixed(2)}MB`,
        );
      } catch (err) {
        log.warn("Failed to retrieve process memory info:", err);
      }
    }, 60000); // every 60 seconds
  }

  app.whenReady().then(async () => {
    if (process.platform === "win32") {
      app.setAppUserModelId("com.digitaldose.invoicegenerator");
    }
    await createSplashWindow();
    createWindow();

    app.on("activate", () => {
      if (
        BrowserWindow.getAllWindows().filter((win) => win !== splashWindow)
          .length === 0
      ) {
        createWindow();
      }
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
      app.quit();
    }
  });
}
