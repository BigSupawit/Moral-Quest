"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function toggleQuestStatus(id: number, currentStatus: boolean) {
  const supabase = await createAdminClient();
  const { error } = await supabase
    .from("quests")
    .update({ is_active: !currentStatus })
    .eq("quests_id", id);

  if (!error) {
    revalidatePath("/admin/quests");
    revalidatePath("/gm/quests");
    revalidatePath("/");
    return { success: true };
  }
  return { success: false, message: error.message };
}

export async function deleteQuest(id: number) {
  const supabase = await createAdminClient();
  const { error } = await supabase
    .from("quests")
    .delete()
    .eq("quests_id", id);

  if (!error) {
    revalidatePath("/admin/quests");
    revalidatePath("/gm/quests");
    revalidatePath("/");
    return { success: true };
  }
  return { success: false, message: error.message };
}
