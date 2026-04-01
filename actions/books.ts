"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { bookSchema } from "@/types/schemas";

export async function getBooks(childId?: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  let query = supabase
    .from("books")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (childId) {
    query = query.eq("child_id", childId);
  }

  const { data } = await query;
  return data || [];
}

export async function getBook(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("books")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  return data;
}

export async function createBook(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const data = {
    childId: formData.get("childId") as string,
    title: formData.get("title") as string,
    author: formData.get("author") as string || undefined,
    subject: formData.get("subject") as string || undefined,
    status: (formData.get("status") as "not_started" | "in_progress" | "completed") || "not_started",
    currentPage: formData.get("currentPage") ? parseInt(formData.get("currentPage") as string) : undefined,
    totalPages: formData.get("totalPages") ? parseInt(formData.get("totalPages") as string) : undefined,
  };

  const result = bookSchema.safeParse(data);
  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  const { error } = await supabase.from("books").insert({
    user_id: user.id,
    child_id: result.data.childId,
    title: result.data.title,
    author: result.data.author || null,
    subject: result.data.subject || null,
    status: result.data.status,
    current_page: result.data.currentPage || null,
    total_pages: result.data.totalPages || null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/books");
  return { success: true };
}

export async function updateBook(id: string, formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const data = {
    childId: formData.get("childId") as string,
    title: formData.get("title") as string,
    author: formData.get("author") as string || undefined,
    subject: formData.get("subject") as string || undefined,
    status: (formData.get("status") as "not_started" | "in_progress" | "completed") || "not_started",
    currentPage: formData.get("currentPage") ? parseInt(formData.get("currentPage") as string) : undefined,
    totalPages: formData.get("totalPages") ? parseInt(formData.get("totalPages") as string) : undefined,
  };

  const result = bookSchema.safeParse(data);
  if (!result.success) {
    return { error: result.error.errors[0].message };
  }

  const { error } = await supabase
    .from("books")
    .update({
      title: result.data.title,
      author: result.data.author || null,
      subject: result.data.subject || null,
      status: result.data.status,
      current_page: result.data.currentPage || null,
      total_pages: result.data.totalPages || null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/books");
  return { success: true };
}

export async function deleteBook(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("books")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/books");
  return { success: true };
}

export async function updateBookProgress(id: string, currentPage: number) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { data: book } = await supabase
    .from("books")
    .select("total_pages")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!book) {
    return { error: "Book not found" };
  }

  const status = book.total_pages && currentPage >= book.total_pages ? "completed" : "in_progress";

  const { error } = await supabase
    .from("books")
    .update({
      current_page: currentPage,
      status,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/books");
  return { success: true };
}
