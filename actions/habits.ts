"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { habitSchema } from "@/types/schemas";

export async function getHabits(childId?: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  let query = supabase
    .from("habits")
    .select("*, habit_logs(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (childId) {
    query = query.eq("child_id", childId);
  }

  const { data } = await query;
  return data || [];
}

export async function createHabit(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const data = {
    childId: formData.get("childId") as string,
    name: formData.get("name") as string,
    description: formData.get("description") as string || undefined,
    frequency: (formData.get("frequency") as "daily" | "weekly" | "monthly") || "daily",
  };

  const result = habitSchema.safeParse(data);
  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  const { error } = await supabase.from("habits").insert({
    user_id: user.id,
    child_id: result.data.childId,
    name: result.data.name,
    description: result.data.description || null,
    frequency: result.data.frequency,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/habits");
  return { success: true };
}

export async function updateHabit(id: string, formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const data = {
    childId: formData.get("childId") as string,
    name: formData.get("name") as string,
    description: formData.get("description") as string || undefined,
    frequency: (formData.get("frequency") as "daily" | "weekly" | "monthly") || "daily",
  };

  const result = habitSchema.safeParse(data);
  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  const { error } = await supabase
    .from("habits")
    .update({
      name: result.data.name,
      description: result.data.description || null,
      frequency: result.data.frequency,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/habits");
  return { success: true };
}

export async function deleteHabit(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("habits")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/habits");
  return { success: true };
}

export async function logHabit(habitId: string, notes?: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  // Verify habit belongs to user
  const { data: habit } = await supabase
    .from("habits")
    .select("id")
    .eq("id", habitId)
    .eq("user_id", user.id)
    .single();

  if (!habit) {
    return { error: "Habit not found" };
  }

  const { error } = await supabase.from("habit_logs").insert({
    habit_id: habitId,
    notes: notes || null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/habits");
  return { success: true };
}

export async function getHabitLogs(habitId: string, limit = 30) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("habit_logs")
    .select("*")
    .eq("habit_id", habitId)
    .order("completed_at", { ascending: false })
    .limit(limit);

  return data || [];
}
