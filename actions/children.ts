"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { childSchema } from "@/types/schemas";

export async function getChildren() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("children")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  return data || [];
}

export async function getChild(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("children")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  return data;
}

export async function createChild(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  // Check child limit for free users
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_status")
    .eq("id", user.id)
    .single();

  const isPaid = profile?.subscription_status === "active";

  if (!isPaid) {
    const { count } = await supabase
      .from("children")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id);

    if (count && count >= 1) {
      return { error: "Free tier limited to 1 child. Upgrade to add more." };
    }
  }

  const data = {
    name: formData.get("name") as string,
    birthDate: formData.get("birthDate") as string || undefined,
    gradeLevel: formData.get("gradeLevel") as string || undefined,
  };

  const result = childSchema.safeParse(data);
  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  const { error } = await supabase.from("children").insert({
    user_id: user.id,
    name: result.data.name,
    birth_date: result.data.birthDate || null,
    grade_level: result.data.gradeLevel || null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateChild(id: string, formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const data = {
    name: formData.get("name") as string,
    birthDate: formData.get("birthDate") as string || undefined,
    gradeLevel: formData.get("gradeLevel") as string || undefined,
  };

  const result = childSchema.safeParse(data);
  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  const { error } = await supabase
    .from("children")
    .update({
      name: result.data.name,
      birth_date: result.data.birthDate || null,
      grade_level: result.data.gradeLevel || null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteChild(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("children")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}
