import { WifiOff, Wifi, CloudOff } from "lucide-react";
import { useNetworkStatus, type NetworkQuality } from "@/hooks/useNetworkStatus";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const config: Record<NetworkQuality, { icon: typeof WifiOff; label: string; className: string } | null> = {
  online: null,
  slow: {
    icon: Wifi,
    label: "Low Network Mode – some features may be limited",
    className: "bg-accent/20 text-accent-foreground border-accent/40",
  },
  offline: {
    icon: WifiOff,
    label: "You're offline – uploads will be queued and synced later",
    className: "bg-destructive/15 text-destructive border-destructive/40",
  },
};

export default function NetworkStatusBanner() {
  const { quality } = useNetworkStatus();
  const cfg = config[quality];

  if (!cfg) return null;

  const Icon = cfg.icon;

  return (
    <div
      className={cn(
        "fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2 px-4 py-2 rounded-full border shadow-lg backdrop-blur-md transition-all animate-in slide-in-from-bottom-4",
        cfg.className
      )}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      <span className="text-sm font-medium whitespace-nowrap">{cfg.label}</span>
    </div>
  );
}
