import { useSupabaseQuery, useSupabaseMutation } from "@/hooks/use-supabase-data";
import { AppSetting } from "@/types";
import { useMemo } from "react";

// Custom hook to fetch and format app settings
export const useAppSettings = () => {
  const { data: settingsArray, isLoading, refetch } = useSupabaseQuery<AppSetting>("app_settings", "app_settings");

  const settings = useMemo(() => {
    if (!settingsArray) return {};
    
    // Convert array of {key, value} objects into a single object {key: value}
    return settingsArray.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {} as Record<string, string>);
  }, [settingsArray]);

  return { settings, isLoading, refetch };
};

// Mutation hook for updating settings (used in admin page)
export const useUpdateSetting = () => {
    // Specify 'key' as the primary key column for the app_settings table
    const updateMutation = useSupabaseMutation("app_settings", "app_settings", "update", "key");
    return updateMutation;
}