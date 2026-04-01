"use client";

import { useState } from "react";
import { Child, Habit, HabitLog } from "@/types/database";
import { createHabit, deleteHabit, logHabit } from "@/actions/habits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, CheckCircle, Circle, Loader2 } from "lucide-react";

type HabitWithLogs = Habit & { habit_logs: HabitLog[] };

export function HabitsManager({
  children,
  habits,
}: {
  children: Child[];
  habits: HabitWithLogs[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [loggingHabit, setLoggingHabit] = useState<string | null>(null);
  const { toast } = useToast();

  async function handleCreate(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await createHabit(formData);
      if (result.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      } else {
        toast({ title: "Success", description: "Habit created!" });
        setIsOpen(false);
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this habit?")) return;
    const result = await deleteHabit(id);
    if (result.error) {
      toast({ title: "Error", description: result.error, variant: "destructive" });
    }
  }

  async function handleLog(habitId: string) {
    setLoggingHabit(habitId);
    try {
      const result = await logHabit(habitId);
      if (result.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      } else {
        toast({ title: "Success", description: "Habit logged!" });
      }
    } finally {
      setLoggingHabit(null);
    }
  }

  function isCompletedToday(logs: HabitLog[]): boolean {
    const today = new Date().toDateString();
    return logs.some((log) => new Date(log.completed_at).toDateString() === today);
  }

  function getStreak(logs: HabitLog[]): number {
    if (logs.length === 0) return 0;

    const sortedLogs = [...logs].sort(
      (a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime()
    );

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const log of sortedLogs) {
      const logDate = new Date(log.completed_at);
      logDate.setHours(0, 0, 0, 0);

      const diffDays = Math.floor(
        (currentDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays <= 1) {
        streak++;
        currentDate = logDate;
      } else {
        break;
      }
    }

    return streak;
  }

  const filteredHabits = selectedChild
    ? habits.filter((h) => h.child_id === selectedChild)
    : habits;

  if (children.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <CheckCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">Add a child first to track habits</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <Select value={selectedChild} onValueChange={setSelectedChild}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="All children" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All children</SelectItem>
            {children.map((child) => (
              <SelectItem key={child.id} value={child.id}>
                {child.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Habit
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form action={handleCreate}>
              <DialogHeader>
                <DialogTitle>Add Habit</DialogTitle>
                <DialogDescription>Create a new habit to track</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="childId">Child</Label>
                  <Select name="childId" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select child" />
                    </SelectTrigger>
                    <SelectContent>
                      {children.map((child) => (
                        <SelectItem key={child.id} value={child.id}>
                          {child.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Habit Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g., Morning routine"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <Input
                    id="description"
                    name="description"
                    placeholder="Brief description"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="frequency">Frequency</Label>
                  <Select name="frequency" defaultValue="daily">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Add Habit
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {filteredHabits.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <CheckCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">No habits yet</p>
            <p className="text-sm text-muted-foreground">Add your first habit above</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredHabits.map((habit) => {
            const child = children.find((c) => c.id === habit.child_id);
            const completed = isCompletedToday(habit.habit_logs);
            const streak = getStreak(habit.habit_logs);

            return (
              <Card key={habit.id} className={completed ? "border-primary/50" : ""}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{habit.name}</CardTitle>
                      <CardDescription>{child?.name}</CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(habit.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {habit.description && (
                    <p className="text-sm text-muted-foreground mb-4">{habit.description}</p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="text-sm">
                      <span className="font-medium">{streak}</span>{" "}
                      <span className="text-muted-foreground">day streak</span>
                    </div>
                    <Button
                      size="sm"
                      variant={completed ? "secondary" : "default"}
                      disabled={completed || loggingHabit === habit.id}
                      onClick={() => handleLog(habit.id)}
                    >
                      {loggingHabit === habit.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : completed ? (
                        <>
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Done
                        </>
                      ) : (
                        <>
                          <Circle className="h-4 w-4 mr-1" />
                          Mark Done
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
