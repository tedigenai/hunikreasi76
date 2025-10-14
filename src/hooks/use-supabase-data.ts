import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { showSuccess, showError } from "@/utils/toast";

// Generic fetch function
const fetchItems = async (tableName: string) => {
  const { data, error } = await supabase.from(tableName).select("*");
  if (error) throw new Error(error.message);
  return data;
};

// Generic hook to fetch all items from a table
export const useSupabaseQuery = <T>(tableName: string, key: string) => {
  return useQuery<T[]>({
    queryKey: [key],
    queryFn: () => fetchItems(tableName),
  });
};

// Generic mutation hook for CRUD operations
export const useSupabaseMutation = (
  tableName: string,
  key: string,
  action: 'insert' | 'update' | 'delete'
) => {
  const queryClient = useQueryClient();

  const mutationFn = async (item: any) => {
    let result;
    if (action === 'insert') {
      result = await supabase.from(tableName).insert(item).select();
    } else if (action === 'update') {
      result = await supabase.from(tableName).update(item).eq('id', item.id).select();
    } else if (action === 'delete') {
      result = await supabase.from(tableName).delete().eq('id', item.id);
    }

    if (result.error) throw new Error(result.error.message);
    return result.data;
  };

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [key] });
      showSuccess(`${key} berhasil di${action === 'insert' ? 'tambahkan' : action === 'update' ? 'perbarui' : 'hapus'}!`);
    },
    onError: (error) => {
      showError(`Gagal ${action}: ${error.message}. Pastikan Anda sudah login sebagai admin Supabase.`);
    },
  });
};