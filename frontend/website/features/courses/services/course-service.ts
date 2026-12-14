import { apiClient } from "@/lib/api/client";
import type {
  Course,
  CourseMaterial,
  Enrollment,
  MaterialType,
} from "@/types";

export interface CreateCoursePayload {
  code: string;
  name: string;
  credits: number;
  semester: number;
  description: string;
  capacity: number;
  schedules: Array<{
    day_of_week: string;
    start_time: string;
    end_time: string;
    room: string;
  }>;
}

export interface CreateMaterialPayload {
  title: string;
  material_type: MaterialType;
  week_number: number;
  content: string;
  resource_url?: string | null;
}

export const courseService = {
  list: (search?: string) =>
    apiClient.get<Course[]>(
      search ? `/courses?search=${encodeURIComponent(search)}` : "/courses"
    ),
  create: (payload: CreateCoursePayload) =>
    apiClient.post<Course>("/courses", payload),
  remove: (courseId: number) => apiClient.del(`/courses/${courseId}`),
  listMaterials: (courseId: number) =>
    apiClient.get<CourseMaterial[]>(`/courses/${courseId}/materials`),
  createMaterial: (courseId: number, payload: CreateMaterialPayload) =>
    apiClient.post<CourseMaterial>(`/courses/${courseId}/materials`, payload),
  deleteMaterial: (courseId: number, materialId: number) =>
    apiClient.del(`/courses/${courseId}/materials/${materialId}`),
  listEnrolledStudents: (courseId: number) =>
    apiClient.get<Enrollment[]>(`/enrollments/course/${courseId}`),
};
