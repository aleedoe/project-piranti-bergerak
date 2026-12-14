import { apiClient } from "@/lib/api/client";
import type { AssessmentGrade, Course, StudentProfile } from "@/types";

export const gradeService = {
  listGrades: () => apiClient.get<AssessmentGrade[]>("/assessments/grades"),
  listCourses: () => apiClient.get<Course[]>("/courses"),
  listStudents: () => apiClient.get<StudentProfile[]>("/students"),
  createGrade: (payload: {
    course_id: number;
    student_id: number;
    title: string;
    score: number;
    max_score: number;
  }) => apiClient.post<AssessmentGrade>("/assessments/grades", payload),
};
