"use client";

import React, { useState } from "react";
import { useElectron } from "@/hooks/use-electron";
import {
  Monitor,
  Bell,
  FolderOpen,
  FileJson,
  Printer,
  FileText,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export function DesktopForm() {
  const { isElectron, electron } = useElectron();
  const [notificationTitle, setNotificationTitle] = useState(
    "Hello from Invoice Generator!",
  );
  const [notificationBody, setNotificationBody] = useState(
    "This is a native desktop notification.",
  );

  const [selectedOpenPath, setSelectedOpenPath] = useState<string | null>(null);
  const [selectedSavePath, setSelectedSavePath] = useState<string | null>(null);
  const [fileWriteStatus, setFileWriteStatus] = useState<string | null>(null);
  const [pdfStatus, setPdfStatus] = useState<string | null>(null);

  if (!isElectron || !electron) {
    return (
      <div className="rounded-xl border border-yellow-200 bg-yellow-50/50 p-6 text-zinc-900 dark:border-yellow-900/30 dark:bg-yellow-950/20 dark:text-zinc-100">
        <div className="flex items-start gap-4">
          <AlertCircle className="size-6 text-yellow-600 dark:text-yellow-500 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-base font-bold text-yellow-800 dark:text-yellow-400">
              Web Mode Active
            </h3>
            <p className="mt-1 text-sm text-yellow-700 dark:text-yellow-300">
              Desktop integration features (File System, Native Dialogs, Direct
              PDF/Printing, Notifications) are disabled when running in a
              standard web browser. Please launch the application as a desktop
              app.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Handle showing a desktop notification
  const handleShowNotification = () => {
    electron.showNotification(notificationTitle, notificationBody);
  };

  // Handle open dialog
  const handleOpenDialog = async () => {
    try {
      const result = await electron.showOpenDialog({
        title: "Select a File to Test Open Dialog",
        properties: ["openFile"],
        filters: [
          { name: "JSON Files", extensions: ["json"] },
          { name: "All Files", extensions: ["*"] },
        ],
      });
      if (!result.canceled && result.filePaths.length > 0) {
        setSelectedOpenPath(result.filePaths[0]);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  // Handle writing a mock file
  const handleSaveAndWriteFile = async () => {
    try {
      const result = await electron.showSaveDialog({
        title: "Choose Location to Save Test JSON",
        defaultPath: "invoice-test.json",
        filters: [{ name: "JSON Files", extensions: ["json"] }],
      });

      if (!result.canceled && result.filePath) {
        setSelectedSavePath(result.filePath);
        const testData = JSON.stringify(
          {
            app: "Invoice Generator",
            timestamp: new Date().toISOString(),
            message:
              "This is a test file written directly via Electron's Node file system.",
          },
          null,
          2,
        );

        const writeRes = await electron.writeFile(result.filePath, testData);
        if (writeRes.success) {
          setFileWriteStatus("File written successfully!");
          electron.showNotification("Success", "Test file written to disk.");
        } else {
          setFileWriteStatus(`Error: ${writeRes.error}`);
        }
      }
    } catch (err: any) {
      setFileWriteStatus(`Error: ${err.message}`);
    }
  };

  // Handle printing
  const handlePrint = async () => {
    const res = await electron.printWindow();
    if (!res.success) {
      alert(`Print failed: ${res.error}`);
    }
  };

  // Handle PDF save
  const handleSavePDF = async () => {
    try {
      const result = await electron.showSaveDialog({
        title: "Export Current View as PDF",
        defaultPath: "dashboard-view.pdf",
        filters: [{ name: "PDF Files", extensions: ["pdf"] }],
      });

      if (!result.canceled && result.filePath) {
        setPdfStatus("Generating PDF...");
        const res = await electron.saveAsPDF(result.filePath);
        if (res.success) {
          setPdfStatus(`PDF saved successfully at ${result.filePath}`);
          electron.showNotification(
            "PDF Exported",
            "The page was exported to PDF.",
          );
        } else {
          setPdfStatus(`Failed: ${res.error}`);
        }
      }
    } catch (err: any) {
      setPdfStatus(`Failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div>
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Monitor className="size-5 text-primary" />
          Native Desktop Integration (Electron)
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Explore and verify native operating system integrations powered by
          Electron.js.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Card 1: System Info & Notifications */}
        <div className="rounded-lg border border-zinc-100 bg-zinc-50/50 p-5 dark:border-zinc-800/50 dark:bg-zinc-900/20 space-y-4">
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <Bell className="size-4 text-zinc-600 dark:text-zinc-400" />
            System & Notifications
          </h3>
          <div className="text-sm space-y-2">
            <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800/80 pb-2">
              <span className="text-zinc-500">Operating System</span>
              <span className="font-semibold capitalize text-zinc-900 dark:text-zinc-100">
                {electron.platform}
              </span>
            </div>
            <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800/80 pb-2">
              <span className="text-zinc-500">Bridge Active</span>
              <span className="font-semibold text-green-600 flex items-center gap-1">
                <CheckCircle2 className="size-3.5" /> Secure API Exposed
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500">
                Notification Title
              </label>
              <input
                type="text"
                autoComplete="off"
                value={notificationTitle}
                onChange={(e) => setNotificationTitle(e.target.value)}
                className="w-full text-sm rounded border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500">
                Notification Body
              </label>
              <input
                type="text"
                autoComplete="off"
                value={notificationBody}
                onChange={(e) => setNotificationBody(e.target.value)}
                className="w-full text-sm rounded border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50"
              />
            </div>
            <button
              onClick={handleShowNotification}
              className="w-full inline-flex items-center justify-center gap-2 text-sm font-medium rounded-lg bg-primary text-white py-2 px-4 hover:bg-primary/95 shadow-sm shadow-primary/20 transition-all cursor-pointer border-none"
            >
              Trigger Desktop Notification
            </button>
          </div>
        </div>

        {/* Card 2: Native Dialogs & File System */}
        <div className="rounded-lg border border-zinc-100 bg-zinc-50/50 p-5 dark:border-zinc-800/50 dark:bg-zinc-900/20 space-y-4">
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <FolderOpen className="size-4 text-zinc-600 dark:text-zinc-400" />
            Native Dialogs & Files
          </h3>

          <div className="space-y-4">
            {/* Open File Dialog */}
            <div className="space-y-2">
              <button
                onClick={handleOpenDialog}
                className="w-full inline-flex items-center justify-center gap-2 text-sm font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 py-2 px-4 transition-all cursor-pointer bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50"
              >
                <FolderOpen className="size-4 text-zinc-500" />
                Select File (Open Dialog)
              </button>
              {selectedOpenPath && (
                <div className="text-xs text-zinc-500 break-all bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-2 rounded">
                  <span className="font-semibold block text-zinc-700 dark:text-zinc-350">
                    Selected Path:
                  </span>
                  {selectedOpenPath}
                </div>
              )}
            </div>

            {/* Save File Dialog + File Write */}
            <div className="space-y-2">
              <button
                onClick={handleSaveAndWriteFile}
                className="w-full inline-flex items-center justify-center gap-2 text-sm font-medium rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 py-2 px-4 transition-all cursor-pointer bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50"
              >
                <FileJson className="size-4 text-zinc-500" />
                Write Mock JSON (Save Dialog)
              </button>
              {selectedSavePath && (
                <div className="text-xs text-zinc-500 break-all bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-2 rounded space-y-1">
                  <span className="font-semibold block text-zinc-700 dark:text-zinc-350">
                    Save Destination:
                  </span>
                  <div className="break-all">{selectedSavePath}</div>
                  {fileWriteStatus && (
                    <div className="text-green-600 font-medium">
                      {fileWriteStatus}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Card 3: Printing & PDF Export */}
        <div className="rounded-lg border border-zinc-100 bg-zinc-50/50 p-5 dark:border-zinc-800/50 dark:bg-zinc-900/20 space-y-4 md:col-span-2">
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
            <Printer className="size-4 text-zinc-600 dark:text-zinc-400" />
            Printing & PDF Generation
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <button
                onClick={handlePrint}
                className="w-full inline-flex items-center justify-center gap-2 text-sm font-medium rounded-lg bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950 py-2.5 px-4 hover:opacity-90 transition-all cursor-pointer border-none"
              >
                <Printer className="size-4" />
                Print Current Page
              </button>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Uses Electron's native print interface to open the default OS
                print configuration screen.
              </p>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleSavePDF}
                className="w-full inline-flex items-center justify-center gap-2 text-sm font-medium rounded-lg bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-950 py-2.5 px-4 hover:opacity-90 transition-all cursor-pointer border-none"
              >
                <FileText className="size-4" />
                Export View as PDF
              </button>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Saves the visual DOM tree of the current window as a PDF file
                directly onto the local drive.
              </p>
              {pdfStatus && (
                <div className="text-xs text-zinc-500 bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-2 rounded">
                  {pdfStatus}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
