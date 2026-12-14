import { apiClient } from "@/lib/api/client";
import type { Course, ScheduleItem } from "@/types";

export const scheduleService = {
  listSchedules: () => apiClient.get<ScheduleItem[]>("/schedules"),
  listCourses: () => apiClient.get<Course[]>("/courses"),
  createSchedule: (payload: {
    course_id: number;
    day_of_week: string;
    start_time: string;
    end_time: string;
    room: string;
  }) => apiClient.post<ScheduleItem>("/schedules", payload),
  deleteSchedule: (scheduleId: number) =>
    apiClient.del(`/schedules/${scheduleId}`),
};
