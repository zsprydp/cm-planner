import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getChildren } from "@/actions/children";
import { getBooks } from "@/actions/books";
import { getNarrations } from "@/actions/ai";
import { NarrationManager } from "@/components/narration-manager";

export default async function NarrationPage() {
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
  const narrations = await getNarrations();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Narration</h1>
        <p className="text-muted-foreground">
          Generate narration questions for any passage using AI.
        </p>
      </div>

      <NarrationManager children={children} books={books} narrations={narrations} />
    </div>
  );
}
