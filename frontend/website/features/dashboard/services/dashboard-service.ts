import { apiClient } from "@/lib/api/client";
import type {
  Announcement,
  Course,
  CourseMaterial,
  ScheduleItem,
} from "@/types";

export const dashboardService = {
  getOverview: async () => {
    const [courses, schedules, materials, announcements] = await Promise.all([
      apiClient.get<Course[]>("/courses"),
      apiClient.get<ScheduleItem[]>("/schedules"),
      apiClient.get<CourseMaterial[]>("/courses/materials/recent"),
      apiClient.get<Announcement[]>("/announcements"),
    ]);
    return { courses, schedules, materials, announcements };
  },
  createAnnouncement: (payload: {
    title: string;
    content: string;
    course_id?: number | null;
  }) => apiClient.post<Announcement>("/announcements", payload),
};
