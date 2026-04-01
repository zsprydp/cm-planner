"use client";

import { useState } from "react";
import { Child, Book } from "@/types/database";
import { createBook, deleteBook, updateBookProgress } from "@/actions/books";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, BookOpen, Loader2 } from "lucide-react";

const SUBJECTS = [
  "History",
  "Science",
  "Literature",
  "Geography",
  "Bible",
  "Nature Study",
  "Mathematics",
  "Art",
  "Music",
  "Other",
];

export function BooksManager({
  children,
  books,
}: {
  children: Child[];
  books: Book[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [updatingProgress, setUpdatingProgress] = useState<string | null>(null);
  const { toast } = useToast();

  async function handleCreate(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await createBook(formData);
      if (result.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      } else {
        toast({ title: "Success", description: "Book added!" });
        setIsOpen(false);
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this book?")) return;
    const result = await deleteBook(id);
    if (result.error) {
      toast({ title: "Error", description: result.error, variant: "destructive" });
    }
  }

  async function handleProgressUpdate(id: string, currentPage: number) {
    setUpdatingProgress(id);
    try {
      const result = await updateBookProgress(id, currentPage);
      if (result.error) {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      }
    } finally {
      setUpdatingProgress(null);
    }
  }

  const filteredBooks = selectedChild
    ? books.filter((b) => b.child_id === selectedChild)
    : books;

  const booksByStatus = {
    in_progress: filteredBooks.filter((b) => b.status === "in_progress"),
    not_started: filteredBooks.filter((b) => b.status === "not_started"),
    completed: filteredBooks.filter((b) => b.status === "completed"),
  };

  if (children.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">Add a child first to track books</p>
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
              Add Book
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form action={handleCreate}>
              <DialogHeader>
                <DialogTitle>Add Book</DialogTitle>
                <DialogDescription>Add a living book to track</DialogDescription>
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
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" placeholder="Book title" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="author">Author (optional)</Label>
                  <Input id="author" name="author" placeholder="Author name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Select name="subject">
                    <SelectTrigger>
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUBJECTS.map((subject) => (
                        <SelectItem key={subject} value={subject}>
                          {subject}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPage">Current Page</Label>
                    <Input
                      id="currentPage"
                      name="currentPage"
                      type="number"
                      min="0"
                      defaultValue="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="totalPages">Total Pages</Label>
                    <Input
                      id="totalPages"
                      name="totalPages"
                      type="number"
                      min="1"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Add Book
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="in_progress">
        <TabsList>
          <TabsTrigger value="in_progress">
            In Progress ({booksByStatus.in_progress.length})
          </TabsTrigger>
          <TabsTrigger value="not_started">
            Not Started ({booksByStatus.not_started.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({booksByStatus.completed.length})
          </TabsTrigger>
        </TabsList>

        {(["in_progress", "not_started", "completed"] as const).map((status) => (
          <TabsContent key={status} value={status}>
            {booksByStatus[status].length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">No books in this category</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {booksByStatus[status].map((book) => {
                  const child = children.find((c) => c.id === book.child_id);
                  const progress = book.total_pages
                    ? Math.round(((book.current_page || 0) / book.total_pages) * 100)
                    : 0;

                  return (
                    <Card key={book.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="text-base line-clamp-1">{book.title}</CardTitle>
                            <CardDescription>
                              {book.author && <span>{book.author} • </span>}
                              {child?.name}
                            </CardDescription>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(book.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {book.subject && (
                          <span className="inline-block text-xs bg-muted px-2 py-1 rounded mb-3">
                            {book.subject}
                          </span>
                        )}
                        {book.total_pages && (
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Progress</span>
                              <span>
                                {book.current_page || 0} / {book.total_pages} pages
                              </span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary transition-all"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            {status !== "completed" && (
                              <div className="flex items-center gap-2 mt-3">
                                <Input
                                  type="number"
                                  min="0"
                                  max={book.total_pages}
                                  defaultValue={book.current_page || 0}
                                  className="w-20 h-8"
                                  onBlur={(e) => {
                                    const value = parseInt(e.target.value);
                                    if (!isNaN(value) && value !== book.current_page) {
                                      handleProgressUpdate(book.id, value);
                                    }
                                  }}
                                />
                                <span className="text-sm text-muted-foreground">pages read</span>
                                {updatingProgress === book.id && (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
