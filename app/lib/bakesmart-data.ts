import { createClient } from "./supabase/client";

export type BakeryTable =
  | "bakesmart_orders"
  | "bakesmart_products"
  | "bakesmart_customers"
  | "bakesmart_expenses";

export type BakeryRecord = {
  id: number;
};

export async function getCurrentUserId(): Promise<string> {
  const supabase = createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Please login again to continue.");
  }

  return user.id;
}

export async function loadBakeryRecords<T extends BakeryRecord>(
  table: BakeryTable,
): Promise<T[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();

  const { data, error } = await supabase
    .from(table)
    .select("record_id, data")
    .eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => ({
    ...(row.data as Omit<T, "id">),
    id: Number(row.record_id),
  })) as T[];
}

export async function saveBakeryRecord<T extends BakeryRecord>(
  table: BakeryTable,
  record: T,
): Promise<void> {
  const supabase = createClient();
  const userId = await getCurrentUserId();

  const { id, ...recordData } = record;

  const { error } = await supabase
    .from(table)
    .upsert(
      {
        user_id: userId,
        record_id: String(id),
        data: recordData,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id,record_id",
      },
    );

  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteBakeryRecord(
  table: BakeryTable,
  recordId: number,
): Promise<void> {
  const supabase = createClient();
  const userId = await getCurrentUserId();

  const { error } = await supabase
    .from(table)
    .delete()
    .eq("user_id", userId)
    .eq("record_id", String(recordId));

  if (error) {
    throw new Error(error.message);
  }
}