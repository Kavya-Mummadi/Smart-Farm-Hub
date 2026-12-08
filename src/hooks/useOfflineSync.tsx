import { useState, useEffect, useCallback } from "react";
import { useNetworkStatus } from "./useNetworkStatus";
import { getPendingUploads, removePendingUpload, type PendingUpload } from "@/lib/offlineQueue";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

/**
 * Watches for connectivity and syncs any queued offline uploads.
 */
export function useOfflineSync(userId: string | undefined) {
  const { isOnline } = useNetworkStatus();
  const { toast } = useToast();
  const [syncing, setSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // Keep pending count up to date
  const refreshCount = useCallback(async () => {
    try {
      const items = await getPendingUploads();
      setPendingCount(items.length);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshCount();
  }, [refreshCount]);

  // Auto-sync when coming back online
  useEffect(() => {
    if (!isOnline || !userId) return;

    const sync = async () => {
      const items = await getPendingUploads();
      if (items.length === 0) return;

      setSyncing(true);
      let synced = 0;

      for (const item of items) {
        try {
          const ext = item.fileName.split(".").pop();
          const path = `${userId}/${Date.now()}-${synced}.${ext}`;
          const blob = new Blob([item.fileData], { type: item.fileType });

          const { error: upErr } = await supabase.storage
            .from("crop-images")
            .upload(path, blob, { cacheControl: "3600", upsert: false });

          if (upErr) throw upErr;

          const { data: { publicUrl } } = supabase.storage
            .from("crop-images")
            .getPublicUrl(path);

          // Trigger detection
          const { error: fnErr } = await supabase.functions.invoke("detect-disease", {
            body: { imageUrl: publicUrl, cropType: item.cropType },
          });

          if (fnErr) throw fnErr;

          await removePendingUpload(item.id!);
          synced++;
        } catch (err) {
          console.error("Sync failed for item", item.id, err);
        }
      }

      setSyncing(false);
      await refreshCount();

      if (synced > 0) {
        toast({
          title: "Offline uploads synced",
          description: `${synced} queued image(s) uploaded and analyzed.`,
        });
      }
    };

    sync();
  }, [isOnline, userId, toast, refreshCount]);

  return { syncing, pendingCount, refreshCount };
}
