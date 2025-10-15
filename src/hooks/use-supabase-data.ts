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

// Generic mutation hook for CRUD operations with optimistic updates
export const useSupabaseMutation = <T extends { [key: string]: any }>(
  tableName: string,
  key: string,
  action: 'insert' | 'update' | 'delete',
  primaryKeyColumn: string = 'id'
) => {
  const queryClient = useQueryClient();

  const mutationFn = async (item: Partial<T>): Promise<T[] | null> => {
    let result;
    if (action === 'insert') {
      result = await supabase.from(tableName).insert(item as T).select();
    } else if (action === 'update') {
      const { [primaryKeyColumn]: pk, ...updateData } = item;
      if (!pk) throw new Error(`Primary key '${primaryKeyColumn}' is required for update.`);
      result = await supabase.from(tableName).update(updateData).eq(primaryKeyColumn, pk).select();
    } else if (action === 'delete') {
      const pk = item[primaryKeyColumn];
      if (!pk) throw new Error(`Primary key '${primaryKeyColumn}' is required for delete.`);
      result = await supabase.from(tableName).delete().eq(primaryKeyColumn, pk);
    } else {
        throw new Error(`Invalid action: ${action}`);
    }

    if (result.error) throw new Error(result.error.message);
    return result.data as T[] | null;
  };

  return useMutation<T[] | null, Error, Partial<T>, { previousData: T[] | undefined }>({
    mutationFn,
    onMutate: async (newItem) => {
      await queryClient.cancelQueries({ queryKey: [key] });
      const previousData = queryClient.getQueryData<T[]>([key]);
      queryClient.setQueryData<T[]>([key], (oldData = []) => {
        if (action === 'insert') {
          const tempItem = { ...newItem, [primaryKeyColumn]: `temp-${Date.now()}` } as T;
          return [...oldData, tempItem];
        }
        if (action === 'update') {
          return oldData.map((item) =>
            item[primaryKeyColumn] === newItem[primaryKeyColumn] ? { ...item, ...newItem } : item
          );
        }
        if (action === 'delete') {
          return oldData.filter((item) => item[primaryKeyColumn] !== newItem[primaryKeyColumn]);
        }
        return oldData;
      });
      return { previousData };
    },
    onError: (err, newItem, context) => {
      if (context?.previousData) {
        queryClient.setQueryData([key], context.previousData);
      }
      showError(`Gagal ${action}: ${err.message}.`);
    },
    onSettled: (data, error) => {
      queryClient.invalidateQueries({ queryKey: [key] });
      if (!error) {
        showSuccess(`${key} berhasil di${action === 'insert' ? 'tambahkan' : action === 'update' ? 'perbarui' : 'hapus'}!`);
      }
    },
  });
};