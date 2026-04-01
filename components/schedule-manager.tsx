"use client";

import { useState } from "react";
import { Child, Schedule } from "@/types/database";
import { ScheduleBlock } from "@/types/schemas";
import { generateSchedule, deleteSchedule, updateSchedule, removeScheduleBlock } from "@/actions/schedule";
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
import { Plus, Trash2, Calendar, Clock, Loader2, X, FileDown } from "lucide-react";
import { exportScheduleToPDF } from "@/lib/pdf";

export function ScheduleManager({
  children,
  schedules,
}: {
  children: Child[];
  schedules: Schedule[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [expandedSchedule, setExpandedSchedule] = useState<string | null>(null);
  const { toast } = useToast();

  async function handleGenerate(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await generateSchedule(formData);
      if (result.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      } else {
        toast({ title: "Success", description: "Schedule generated!" });
        setIsOpen(false);
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this schedule?")) return;
    const result = await deleteSchedule(id);
    if (result.error) {
      toast({ title: "Error", description: result.error, variant: "destructive" });
    }
  }

  async function handleRemoveBlock(scheduleId: string, index: number) {
    const result = await removeScheduleBlock(scheduleId, index);
    if (result.error) {
      toast({ title: "Error", description: result.error, variant: "destructive" });
    }
  }

  const filteredSchedules = selectedChild
    ? schedules.filter((s) => s.child_id === selectedChild)
    : schedules;

  if (children.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">Add a child first to create schedules</p>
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
              Generate Schedule
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form action={handleGenerate}>
              <DialogHeader>
                <DialogTitle>Generate Schedule</DialogTitle>
                <DialogDescription>
                  Create a Charlotte Mason-style daily schedule
                </DialogDescription>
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
                  <Label htmlFor="name">Schedule Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g., Monday Schedule"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    name="startTime"
                    type="time"
                    defaultValue="08:00"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="includeBreaks"
                    name="includeBreaks"
                    value="true"
                    defaultChecked
                    className="rounded"
                  />
                  <Label htmlFor="includeBreaks">Include breaks</Label>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Generate
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {filteredSchedules.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">No schedules yet</p>
            <p className="text-sm text-muted-foreground">Generate your first schedule above</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredSchedules.map((schedule) => {
            const child = children.find((c) => c.id === schedule.child_id);
            const blocks = schedule.schedule_data as ScheduleBlock[];
            const isExpanded = expandedSchedule === schedule.id;

            return (
              <Card key={schedule.id}>
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedSchedule(isExpanded ? null : schedule.id)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{schedule.name}</CardTitle>
                      <CardDescription>
                        {child?.name} • {blocks.length} blocks
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          exportScheduleToPDF(schedule.name, child?.name || "Student", blocks);
                        }}
                      >
                        <FileDown className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(schedule.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                {isExpanded && (
                  <CardContent>
                    <div className="space-y-2">
                      {blocks.map((block, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg group"
                        >
                          <div className="flex items-center gap-2 text-sm font-medium w-20">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            {block.time}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{block.subject}</p>
                            {block.activity && (
                              <p className="text-sm text-muted-foreground">{block.activity}</p>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">{block.duration} min</div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="opacity-0 group-hover:opacity-100"
                            onClick={() => handleRemoveBlock(schedule.id, index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
