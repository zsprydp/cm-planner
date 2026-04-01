import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getChildren } from "@/actions/children";
import { getBooks } from "@/actions/books";
import { BooksManager } from "@/components/books-manager";

export default async function BooksPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_status")
    .eq("id", user?.id)
    .single();

  const isPaid = profile?.subscription_status === "active";

  if (!isPaid) {
    redirect("/dashboard/settings");
  }

  const children = await getChildren();
  const books = await getBooks();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Books</h1>
        <p className="text-muted-foreground">
          Track reading progress across your living books.
        </p>
      </div>

      <BooksManager children={children} books={books} />
    </div>
  );
}
