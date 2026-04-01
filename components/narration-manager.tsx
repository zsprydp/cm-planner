"use client";

import { useState } from "react";
import { Child, Book, Narration } from "@/types/database";
import { createNarration, deleteNarration } from "@/actions/ai";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Plus, Trash2, Sparkles, Loader2, FileDown } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { exportNarrationToPDF } from "@/lib/pdf";

type NarrationWithChild = Narration & { children: { name: string } | null };

export function NarrationManager({
  children,
  books,
  narrations,
}: {
  children: Child[];
  books: Book[];
  narrations: NarrationWithChild[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [selectedBook, setSelectedBook] = useState<string>("");
  const { toast } = useToast();

  const childBooks = selectedChild
    ? books.filter((b) => b.child_id === selectedChild)
    : [];

  async function handleCreate(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await createNarration(formData);
      if (result.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      } else {
        toast({ title: "Success", description: "Narration questions generated!" });
        setIsOpen(false);
        setSelectedChild("");
        setSelectedBook("");
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this narration?")) return;
    const result = await deleteNarration(id);
    if (result.error) {
      toast({ title: "Error", description: result.error, variant: "destructive" });
    }
  }

  const filteredNarrations = selectedChild
    ? narrations.filter((n) => n.child_id === selectedChild)
    : narrations;

  if (children.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">Add a child first to generate narrations</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <Select value={selectedChild} onValueChange={(v) => { setSelectedChild(v); setSelectedBook(""); }}>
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
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Narration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <form action={handleCreate}>
              <DialogHeader>
                <DialogTitle>Generate Narration Questions</DialogTitle>
                <DialogDescription>
                  Enter a passage and let AI generate age-appropriate narration questions
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="childId">Child</Label>
                  <Select
                    name="childId"
                    required
                    value={selectedChild}
                    onValueChange={(v) => { setSelectedChild(v); setSelectedBook(""); }}
                  >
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
                  <Label htmlFor="bookId">Book (optional)</Label>
                  <Select name="bookId" value={selectedBook} onValueChange={setSelectedBook}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select from library" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None - enter manually</SelectItem>
                      {childBooks.map((book) => (
                        <SelectItem key={book.id} value={book.id}>
                          {book.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bookTitle">Book Title</Label>
                  <Input
                    id="bookTitle"
                    name="bookTitle"
                    defaultValue={childBooks.find((b) => b.id === selectedBook)?.title || ""}
                    placeholder="Enter book title"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="passage">Passage</Label>
                  <Textarea
                    id="passage"
                    name="passage"
                    placeholder="Paste or type the passage here..."
                    className="min-h-[150px]"
                    required
                  />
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

      {filteredNarrations.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">No narrations yet</p>
            <p className="text-sm text-muted-foreground">Generate your first narration above</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredNarrations.map((narration) => (
            <Card key={narration.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{narration.book_title}</CardTitle>
                    <CardDescription>
                      {narration.children?.name} • {formatDate(narration.created_at)}
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(narration.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium text-sm mb-2">Passage</h4>
                  <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                    {narration.passage.length > 300
                      ? `${narration.passage.slice(0, 300)}...`
                      : narration.passage}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-sm mb-2">Narration Questions</h4>
                  <div className="text-sm whitespace-pre-wrap bg-primary/5 p-3 rounded-md">
                    {narration.questions}
                  </div>
                </div>
                <div className="pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => exportNarrationToPDF(
                      narration.book_title,
                      narration.children?.name || "Student",
                      narration.passage,
                      narration.questions
                    )}
                  >
                    <FileDown className="h-4 w-4 mr-1" />
                    Export PDF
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
