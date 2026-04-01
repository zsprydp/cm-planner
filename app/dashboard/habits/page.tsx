import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getChildren } from "@/actions/children";
import { getHabits } from "@/actions/habits";
import { HabitsManager } from "@/components/habits-manager";

export default async function HabitsPage() {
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
  const habits = await getHabits();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Habit Tracking</h1>
        <p className="text-muted-foreground">
          Build character through consistent habit training.
        </p>
      </div>

      <HabitsManager children={children} habits={habits} />
    </div>
  );
}
