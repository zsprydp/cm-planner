import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getChildren } from "@/actions/children";
import { getCopywork } from "@/actions/ai";
import { CopyworkManager } from "@/components/copywork-manager";

export default async function CopyworkPage() {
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
  const copywork = await getCopywork();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Copywork</h1>
        <p className="text-muted-foreground">
          Generate beautiful copywork passages for handwriting practice.
        </p>
      </div>

      <CopyworkManager children={children} copywork={copywork} />
    </div>
  );
}
