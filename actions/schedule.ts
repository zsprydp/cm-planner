"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { ScheduleBlock } from "@/types/schemas";

// Charlotte Mason schedule defaults
const CM_SCHEDULE_TEMPLATE: ScheduleBlock[] = [
  { time: "08:00", duration: 15, subject: "Morning Time", activity: "Hymn, poem, and prayer" },
  { time: "08:15", duration: 20, subject: "Math", activity: "Math lesson and practice" },
  { time: "08:35", duration: 5, subject: "Break", activity: "Movement break" },
  { time: "08:40", duration: 20, subject: "Language Arts", activity: "Copywork or dictation" },
  { time: "09:00", duration: 20, subject: "Reading", activity: "Living books - History" },
  { time: "09:20", duration: 10, subject: "Narration", activity: "Oral narration" },
  { time: "09:30", duration: 15, subject: "Break", activity: "Outdoor free play" },
  { time: "09:45", duration: 20, subject: "Reading", activity: "Living books - Science/Nature" },
  { time: "10:05", duration: 10, subject: "Nature Study", activity: "Nature journal entry" },
  { time: "10:15", duration: 20, subject: "Art/Music", activity: "Picture study or composer study" },
  { time: "10:35", duration: 15, subject: "Handicrafts", activity: "Handwork project" },
  { time: "10:50", duration: 10, subject: "Foreign Language", activity: "Language practice" },
];

export async function getSchedules(childId?: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  let query = supabase
    .from("schedules")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (childId) {
    query = query.eq("child_id", childId);
  }

  const { data } = await query;
  return data || [];
}

export async function getSchedule(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("schedules")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  return data;
}

export async function generateSchedule(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const childId = formData.get("childId") as string;
  const name = formData.get("name") as string;
  const startTime = formData.get("startTime") as string || "08:00";
  const includeBreaks = formData.get("includeBreaks") === "true";

  if (!childId || !name) {
    return { error: "Child and schedule name are required" };
  }

  // Generate schedule based on template with adjusted start time
  const [startHour, startMinute] = startTime.split(":").map(Number);
  let currentMinutes = startHour * 60 + startMinute;

  const schedule: ScheduleBlock[] = CM_SCHEDULE_TEMPLATE
    .filter(block => includeBreaks || block.subject !== "Break")
    .map(block => {
      const hours = Math.floor(currentMinutes / 60);
      const minutes = currentMinutes % 60;
      const time = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
      currentMinutes += block.duration;
      return { ...block, time };
    });

  const { data, error } = await supabase
    .from("schedules")
    .insert({
      user_id: user.id,
      child_id: childId,
      name,
      schedule_data: schedule,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/schedule");
  return { success: true, data };
}

export async function updateSchedule(id: string, blocks: ScheduleBlock[]) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("schedules")
    .update({ schedule_data: blocks })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/schedule");
  return { success: true };
}

export async function deleteSchedule(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("schedules")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/schedule");
  return { success: true };
}

export async function addScheduleBlock(scheduleId: string, block: ScheduleBlock) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { data: schedule } = await supabase
    .from("schedules")
    .select("schedule_data")
    .eq("id", scheduleId)
    .eq("user_id", user.id)
    .single();

  if (!schedule) {
    return { error: "Schedule not found" };
  }

  const blocks = [...(schedule.schedule_data as ScheduleBlock[]), block];
  blocks.sort((a, b) => a.time.localeCompare(b.time));

  const { error } = await supabase
    .from("schedules")
    .update({ schedule_data: blocks })
    .eq("id", scheduleId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/schedule");
  return { success: true };
}

export async function removeScheduleBlock(scheduleId: string, blockIndex: number) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { data: schedule } = await supabase
    .from("schedules")
    .select("schedule_data")
    .eq("id", scheduleId)
    .eq("user_id", user.id)
    .single();

  if (!schedule) {
    return { error: "Schedule not found" };
  }

  const blocks = (schedule.schedule_data as ScheduleBlock[]).filter((_, i) => i !== blockIndex);

  const { error } = await supabase
    .from("schedules")
    .update({ schedule_data: blocks })
    .eq("id", scheduleId)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/schedule");
  return { success: true };
}
