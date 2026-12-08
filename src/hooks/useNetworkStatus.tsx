import { useState, useEffect, useCallback } from "react";

export type NetworkQuality = "online" | "slow" | "offline";

interface NetworkStatus {
  isOnline: boolean;
  quality: NetworkQuality;
  effectiveType: string | null;
  downlink: number | null;
}

export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>(() => ({
    isOnline: navigator.onLine,
    quality: navigator.onLine ? "online" : "offline",
    effectiveType: null,
    downlink: null,
  }));

  const update = useCallback(() => {
    const online = navigator.onLine;
    const conn = (navigator as any).connection;

    let quality: NetworkQuality = online ? "online" : "offline";
    let effectiveType: string | null = null;
    let downlink: number | null = null;

    if (online && conn) {
      effectiveType = conn.effectiveType ?? null;
      downlink = conn.downlink ?? null;
      if (effectiveType === "slow-2g" || effectiveType === "2g" || (downlink !== null && downlink < 0.5)) {
        quality = "slow";
      }
    }

    setStatus({ isOnline: online, quality, effectiveType, downlink });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    const conn = (navigator as any).connection;
    if (conn) conn.addEventListener("change", update);

    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      if (conn) conn.removeEventListener("change", update);
    };
  }, [update]);

  return status;
}
