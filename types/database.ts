export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          subscription_status: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          subscription_status?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          subscription_status?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      children: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          birth_date: string | null;
          grade_level: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          birth_date?: string | null;
          grade_level?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          birth_date?: string | null;
          grade_level?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          child_id: string;
          name: string;
          description: string | null;
          frequency: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          child_id: string;
          name: string;
          description?: string | null;
          frequency?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          child_id?: string;
          name?: string;
          description?: string | null;
          frequency?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      habit_logs: {
        Row: {
          id: string;
          habit_id: string;
          completed_at: string;
          notes: string | null;
        };
        Insert: {
          id?: string;
          habit_id: string;
          completed_at?: string;
          notes?: string | null;
        };
        Update: {
          id?: string;
          habit_id?: string;
          completed_at?: string;
          notes?: string | null;
        };
      };
      books: {
        Row: {
          id: string;
          user_id: string;
          child_id: string;
          title: string;
          author: string | null;
          subject: string | null;
          status: string;
          current_page: number | null;
          total_pages: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          child_id: string;
          title: string;
          author?: string | null;
          subject?: string | null;
          status?: string;
          current_page?: number | null;
          total_pages?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          child_id?: string;
          title?: string;
          author?: string | null;
          subject?: string | null;
          status?: string;
          current_page?: number | null;
          total_pages?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      schedules: {
        Row: {
          id: string;
          user_id: string;
          child_id: string;
          name: string;
          schedule_data: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          child_id: string;
          name: string;
          schedule_data: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          child_id?: string;
          name?: string;
          schedule_data?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      narrations: {
        Row: {
          id: string;
          user_id: string;
          child_id: string;
          book_id: string | null;
          book_title: string;
          passage: string;
          questions: string;
          response: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          child_id: string;
          book_id?: string | null;
          book_title: string;
          passage: string;
          questions: string;
          response?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          child_id?: string;
          book_id?: string | null;
          book_title?: string;
          passage?: string;
          questions?: string;
          response?: string | null;
          created_at?: string;
        };
      };
      copywork: {
        Row: {
          id: string;
          user_id: string;
          child_id: string;
          passage: string;
          source: string;
          difficulty: string;
          style: string;
          completed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          child_id: string;
          passage: string;
          source: string;
          difficulty?: string;
          style?: string;
          completed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          child_id?: string;
          passage?: string;
          source?: string;
          difficulty?: string;
          style?: string;
          completed?: boolean;
          created_at?: string;
        };
      };
    };
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Child = Database["public"]["Tables"]["children"]["Row"];
export type Habit = Database["public"]["Tables"]["habits"]["Row"];
export type HabitLog = Database["public"]["Tables"]["habit_logs"]["Row"];
export type Book = Database["public"]["Tables"]["books"]["Row"];
export type Schedule = Database["public"]["Tables"]["schedules"]["Row"];
export type Narration = Database["public"]["Tables"]["narrations"]["Row"];
export type Copywork = Database["public"]["Tables"]["copywork"]["Row"];
