import { createClient } from "@/lib/supabase/server";
import { getChildren } from "@/actions/children";
import { getSchedules } from "@/actions/schedule";
import { getBooks } from "@/actions/books";
import { getHabits } from "@/actions/habits";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChildrenManager } from "@/components/children-manager";
import Link from "next/link";
import { Calendar, BookOpen, CheckCircle, Users, Sparkles, PenTool } from "lucide-react";

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user?.id)
    .single();

  const isPaid = profile?.subscription_status === "active";

  const children = await getChildren();
  const schedules = await getSchedules();
  const books = await getBooks();
  const habits = await getHabits();

  const stats = [
    { label: "Children", value: children.length, icon: Users },
    { label: "Schedules", value: schedules.length, icon: Calendar },
    { label: "Books", value: books.length, icon: BookOpen },
    { label: "Habits", value: habits.length, icon: CheckCircle },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}!</h1>
        <p className="text-muted-foreground">Here&apos;s an overview of your homeschool planning.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Children Section */}
      <Card>
        <CardHeader>
          <CardTitle>Your Children</CardTitle>
          <CardDescription>
            Manage your children&apos;s profiles
            {!isPaid && " (Free tier: 1 child)"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChildrenManager children={children} isPaid={isPaid} />
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Schedule
            </CardTitle>
            <CardDescription>Create and manage daily schedules</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/schedule">
              <Button className="w-full">View Schedules</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className={!isPaid ? "opacity-60" : ""}>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              AI Narration
              {!isPaid && <span className="text-xs bg-muted px-2 py-0.5 rounded">Pro</span>}
            </CardTitle>
            <CardDescription>Generate narration questions with AI</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href={isPaid ? "/dashboard/narration" : "/dashboard/settings"}>
              <Button className="w-full" variant={isPaid ? "default" : "secondary"}>
                {isPaid ? "Create Narration" : "Upgrade to Access"}
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className={!isPaid ? "opacity-60" : ""}>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <PenTool className="h-5 w-5 text-primary" />
              AI Copywork
              {!isPaid && <span className="text-xs bg-muted px-2 py-0.5 rounded">Pro</span>}
            </CardTitle>
            <CardDescription>Generate copywork passages with AI</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href={isPaid ? "/dashboard/copywork" : "/dashboard/settings"}>
              <Button className="w-full" variant={isPaid ? "default" : "secondary"}>
                {isPaid ? "Create Copywork" : "Upgrade to Access"}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
