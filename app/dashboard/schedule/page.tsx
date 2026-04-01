import { getChildren } from "@/actions/children";
import { getSchedules } from "@/actions/schedule";
import { ScheduleManager } from "@/components/schedule-manager";

export default async function SchedulePage() {
  const children = await getChildren();
  const schedules = await getSchedules();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Schedule</h1>
        <p className="text-muted-foreground">
          Create and manage daily schedules based on Charlotte Mason principles.
        </p>
      </div>

      <ScheduleManager children={children} schedules={schedules} />
    </div>
  );
}
