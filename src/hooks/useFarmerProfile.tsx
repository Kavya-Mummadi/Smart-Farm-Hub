import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface FarmerProfile {
  id: string;
  user_id: string;
  name: string;
  location_state: string;
  location_district: string;
  crop_types: string[];
  farm_size: string;
  created_at: string;
  updated_at: string;
}

export const useFarmerProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      const { data, error: fetchError } = await supabase
        .from("farmer_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (fetchError) {
        if (fetchError.code === "PGRST116") {
          // No profile found - this shouldn't happen due to trigger, but handle it
          setProfile(null);
        } else {
          throw fetchError;
        }
      } else {
        setProfile(data);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<FarmerProfile>) => {
    if (!user || !profile) return { error: new Error("No user or profile") };

    try {
      const { data, error: updateError } = await supabase
        .from("farmer_profiles")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id)
        .select()
        .single();

      if (updateError) throw updateError;
      
      setProfile(data);
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user]);

  return { profile, loading, error, updateProfile, refetch: fetchProfile };
};
