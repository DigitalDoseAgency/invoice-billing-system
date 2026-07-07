import { useEffect, useState } from "react";
import { ElectronAPI } from "@/types/electron";

export function useElectron() {
  const [isElectron, setIsElectron] = useState<boolean>(false);
  const [electron, setElectron] = useState<ElectronAPI | null>(null);

  useEffect(() => {
    // Only access 'window' in the client-side browser context.
    if (typeof window !== "undefined" && window.electronAPI) {
      setIsElectron(true);
      setElectron(window.electronAPI);
    }
  }, []);

  return { isElectron, electron };
}
