import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Name must be at least 2 characters"),
});

export const childSchema = z.object({
  name: z.string().min(1, "Name is required"),
  birthDate: z.string().optional(),
  gradeLevel: z.string().optional(),
});

export const habitSchema = z.object({
  childId: z.string().uuid("Invalid child ID"),
  name: z.string().min(1, "Habit name is required"),
  description: z.string().optional(),
  frequency: z.enum(["daily", "weekly", "monthly"]).default("daily"),
});

export const bookSchema = z.object({
  childId: z.string().uuid("Invalid child ID"),
  title: z.string().min(1, "Book title is required"),
  author: z.string().optional(),
  subject: z.string().optional(),
  status: z.enum(["not_started", "in_progress", "completed"]).default("not_started"),
  currentPage: z.number().int().min(0).optional(),
  totalPages: z.number().int().min(1).optional(),
});

export const scheduleBlockSchema = z.object({
  time: z.string(),
  duration: z.number().int().min(5).max(120),
  subject: z.string(),
  activity: z.string().optional(),
  bookId: z.string().uuid().optional(),
});

export const scheduleSchema = z.object({
  childId: z.string().uuid("Invalid child ID"),
  name: z.string().min(1, "Schedule name is required"),
  blocks: z.array(scheduleBlockSchema),
});

export const narrationSchema = z.object({
  childId: z.string().uuid("Invalid child ID"),
  bookId: z.string().uuid().optional(),
  bookTitle: z.string().min(1, "Book title is required"),
  passage: z.string().min(10, "Passage must be at least 10 characters"),
});

export const copyworkSchema = z.object({
  childId: z.string().uuid("Invalid child ID"),
  topic: z.string().min(1, "Topic is required"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  style: z.enum(["poetry", "prose", "scripture", "historical"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ChildInput = z.infer<typeof childSchema>;
export type HabitInput = z.infer<typeof habitSchema>;
export type BookInput = z.infer<typeof bookSchema>;
export type ScheduleBlock = z.infer<typeof scheduleBlockSchema>;
export type ScheduleInput = z.infer<typeof scheduleSchema>;
export type NarrationInput = z.infer<typeof narrationSchema>;
export type CopyworkInput = z.infer<typeof copyworkSchema>;
