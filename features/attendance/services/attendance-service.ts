import { apiClient } from "@/lib/api/client";
import type { AttendanceSession, Course } from "@/types";

export const attendanceService = {
  listSessions: () => apiClient.get<AttendanceSession[]>("/attendance/sessions"),
  listCourses: () => apiClient.get<Course[]>("/courses"),
  createSession: (payload: {
    course_id: number;
    session_date: string;
    topic: string;
  }) =>
    apiClient.post<AttendanceSession>("/attendance/sessions", {
      ...payload,
      records: [],
    }),
};
