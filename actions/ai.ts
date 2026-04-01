"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { generateNarrationPrompt, generateCopyworkPassage } from "@/lib/claude";
import { narrationSchema, copyworkSchema } from "@/types/schemas";

export async function getNarrations(childId?: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  let query = supabase
    .from("narrations")
    .select("*, children(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (childId) {
    query = query.eq("child_id", childId);
  }

  const { data } = await query;
  return data || [];
}

export async function createNarration(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  // Check subscription
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_status")
    .eq("id", user.id)
    .single();

  if (profile?.subscription_status !== "active") {
    return { error: "Pro subscription required" };
  }

  const data = {
    childId: formData.get("childId") as string,
    bookId: formData.get("bookId") as string || undefined,
    bookTitle: formData.get("bookTitle") as string,
    passage: formData.get("passage") as string,
  };

  const result = narrationSchema.safeParse(data);
  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  // Get child's age for age-appropriate questions
  const { data: child } = await supabase
    .from("children")
    .select("birth_date")
    .eq("id", result.data.childId)
    .single();

  const childAge = child?.birth_date
    ? Math.floor((Date.now() - new Date(child.birth_date).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : 10; // Default to 10 if no birth date

  try {
    const questions = await generateNarrationPrompt(
      result.data.bookTitle,
      result.data.passage,
      childAge
    );

    const { error } = await supabase.from("narrations").insert({
      user_id: user.id,
      child_id: result.data.childId,
      book_id: result.data.bookId || null,
      book_title: result.data.bookTitle,
      passage: result.data.passage,
      questions,
    });

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/dashboard/narration");
    return { success: true, questions };
  } catch (err) {
    console.error("AI generation error:", err);
    return { error: "Failed to generate narration questions" };
  }
}

export async function deleteNarration(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("narrations")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/narration");
  return { success: true };
}

export async function getCopywork(childId?: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  let query = supabase
    .from("copywork")
    .select("*, children(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (childId) {
    query = query.eq("child_id", childId);
  }

  const { data } = await query;
  return data || [];
}

export async function createCopywork(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  // Check subscription
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_status")
    .eq("id", user.id)
    .single();

  if (profile?.subscription_status !== "active") {
    return { error: "Pro subscription required" };
  }

  const data = {
    childId: formData.get("childId") as string,
    topic: formData.get("topic") as string,
    difficulty: formData.get("difficulty") as "easy" | "medium" | "hard",
    style: formData.get("style") as "poetry" | "prose" | "scripture" | "historical",
  };

  const result = copyworkSchema.safeParse(data);
  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  try {
    const generated = await generateCopyworkPassage(
      result.data.topic,
      result.data.difficulty,
      result.data.style
    );

    const { error } = await supabase.from("copywork").insert({
      user_id: user.id,
      child_id: result.data.childId,
      passage: generated.passage,
      source: generated.source,
      difficulty: result.data.difficulty,
      style: result.data.style,
    });

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/dashboard/copywork");
    return { success: true, ...generated };
  } catch (err) {
    console.error("AI generation error:", err);
    return { error: "Failed to generate copywork passage" };
  }
}

export async function deleteCopywork(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("copywork")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/copywork");
  return { success: true };
}

export async function toggleCopyworkComplete(id: string, completed: boolean) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("copywork")
    .update({ completed })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/copywork");
  return { success: true };
}
