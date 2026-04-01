"use client";

import { useState } from "react";
import { Child } from "@/types/database";
import { createChild, updateChild, deleteChild } from "@/actions/children";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Plus, Pencil, Trash2, User, Loader2 } from "lucide-react";
import { getInitials } from "@/lib/utils";

const GRADE_LEVELS = [
  "Pre-K",
  "Kindergarten",
  "1st Grade",
  "2nd Grade",
  "3rd Grade",
  "4th Grade",
  "5th Grade",
  "6th Grade",
  "7th Grade",
  "8th Grade",
  "9th Grade",
  "10th Grade",
  "11th Grade",
  "12th Grade",
];

export function ChildrenManager({
  children,
  isPaid,
}: {
  children: Child[];
  isPaid: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  const { toast } = useToast();

  const canAddChild = isPaid || children.length < 1;

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    try {
      const result = editingChild
        ? await updateChild(editingChild.id, formData)
        : await createChild(formData);

      if (result.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      } else {
        toast({ title: "Success", description: editingChild ? "Child updated" : "Child added" });
        setIsOpen(false);
        setEditingChild(null);
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this child? All associated data will be lost.")) {
      return;
    }

    const result = await deleteChild(id);
    if (result.error) {
      toast({ title: "Error", description: result.error, variant: "destructive" });
    } else {
      toast({ title: "Success", description: "Child deleted" });
    }
  }

  function openEdit(child: Child) {
    setEditingChild(child);
    setIsOpen(true);
  }

  function openNew() {
    setEditingChild(null);
    setIsOpen(true);
  }

  return (
    <div className="space-y-4">
      {children.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No children added yet</p>
          <p className="text-sm">Add your first child to get started</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {children.map((child) => (
            <div
              key={child.id}
              className="flex items-center gap-3 p-4 border rounded-lg bg-background"
            >
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                {getInitials(child.name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{child.name}</p>
                <p className="text-sm text-muted-foreground">
                  {child.grade_level || "No grade set"}
                </p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => openEdit(child)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(child.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button onClick={openNew} disabled={!canAddChild}>
            <Plus className="h-4 w-4 mr-2" />
            Add Child
          </Button>
        </DialogTrigger>
        <DialogContent>
          <form action={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingChild ? "Edit Child" : "Add Child"}</DialogTitle>
              <DialogDescription>
                {editingChild
                  ? "Update your child's information"
                  : "Add a new child to your homeschool"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={editingChild?.name || ""}
                  placeholder="Child's name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="birthDate">Birth Date (optional)</Label>
                <Input
                  id="birthDate"
                  name="birthDate"
                  type="date"
                  defaultValue={editingChild?.birth_date || ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gradeLevel">Grade Level (optional)</Label>
                <Select name="gradeLevel" defaultValue={editingChild?.grade_level || ""}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select grade" />
                  </SelectTrigger>
                  <SelectContent>
                    {GRADE_LEVELS.map((grade) => (
                      <SelectItem key={grade} value={grade}>
                        {grade}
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
                {editingChild ? "Save Changes" : "Add Child"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {!canAddChild && (
        <p className="text-sm text-muted-foreground">
          Upgrade to Pro to add more children.
        </p>
      )}
    </div>
  );
}
