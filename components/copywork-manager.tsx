"use client";

import { useState } from "react";
import { Child, Copywork } from "@/types/database";
import { createCopywork, deleteCopywork, toggleCopyworkComplete } from "@/actions/ai";
import { exportCopyworkToPDF } from "@/lib/pdf";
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
import { Plus, Trash2, PenTool, Loader2, CheckCircle, Circle, FileDown } from "lucide-react";
import { formatDate } from "@/lib/utils";

type CopyworkWithChild = Copywork & { children: { name: string } | null };

const STYLES = [
  { value: "poetry", label: "Poetry" },
  { value: "prose", label: "Prose" },
  { value: "scripture", label: "Scripture" },
  { value: "historical", label: "Historical" },
];

const DIFFICULTIES = [
  { value: "easy", label: "Easy (20-40 words)" },
  { value: "medium", label: "Medium (40-60 words)" },
  { value: "hard", label: "Hard (60-100 words)" },
];

export function CopyworkManager({
  children,
  copywork,
}: {
  children: Child[];
  copywork: CopyworkWithChild[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const { toast } = useToast();

  async function handleCreate(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await createCopywork(formData);
      if (result.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      } else {
        toast({ title: "Success", description: "Copywork passage generated!" });
        setIsOpen(false);
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this copywork?")) return;
    const result = await deleteCopywork(id);
    if (result.error) {
      toast({ title: "Error", description: result.error, variant: "destructive" });
    }
  }

  async function handleToggle(id: string, completed: boolean) {
    setTogglingId(id);
    try {
      const result = await toggleCopyworkComplete(id, !completed);
      if (result.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      }
    } finally {
      setTogglingId(null);
    }
  }

  function handleExport(item: CopyworkWithChild) {
    exportCopyworkToPDF(item.passage, item.source, item.children?.name || "Student");
  }

  const filteredCopywork = selectedChild
    ? copywork.filter((c) => c.child_id === selectedChild)
    : copywork;

  if (children.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <PenTool className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">Add a child first to generate copywork</p>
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
              <PenTool className="h-4 w-4 mr-2" />
              Generate Copywork
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form action={handleCreate}>
              <DialogHeader>
                <DialogTitle>Generate Copywork Passage</DialogTitle>
                <DialogDescription>
                  AI will generate a beautiful passage for copywork practice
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
                  <Label htmlFor="topic">Topic/Theme</Label>
                  <Input
                    id="topic"
                    name="topic"
                    placeholder="e.g., Nature, Courage, Kindness"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="style">Style</Label>
                  <Select name="style" defaultValue="prose">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STYLES.map((style) => (
                        <SelectItem key={style.value} value={style.value}>
                          {style.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select name="difficulty" defaultValue="medium">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DIFFICULTIES.map((diff) => (
                        <SelectItem key={diff.value} value={diff.value}>
                          {diff.label}
                        </SelectItem>
                      ))}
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
                  Generate
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {filteredCopywork.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <PenTool className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">No copywork yet</p>
            <p className="text-sm text-muted-foreground">Generate your first copywork above</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredCopywork.map((item) => (
            <Card key={item.id} className={item.completed ? "opacity-60" : ""}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      {item.style.charAt(0).toUpperCase() + item.style.slice(1)}
                      <span className="text-xs bg-muted px-2 py-0.5 rounded capitalize">
                        {item.difficulty}
                      </span>
                    </CardTitle>
                    <CardDescription>
                      {item.children?.name} • {formatDate(item.created_at)}
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(item.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="text-sm whitespace-pre-wrap leading-relaxed font-serif">
                    {item.passage}
                  </p>
                  <p className="text-xs text-muted-foreground mt-3 italic">
                    — {item.source}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <Button
                    size="sm"
                    variant={item.completed ? "secondary" : "outline"}
                    disabled={togglingId === item.id}
                    onClick={() => handleToggle(item.id, item.completed)}
                  >
                    {togglingId === item.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : item.completed ? (
                      <>
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Completed
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4 mr-1" />
                        Mark Done
                      </>
                    )}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleExport(item)}>
                    <FileDown className="h-4 w-4 mr-1" />
                    PDF
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
