export type UserRole = "student" | "lecturer";

export type MaterialType =
  | "slide"
  | "note"
  | "reading"
  | "assignment"
  | "video"
  | "link";

export interface StudentProfile {
  id: number;
  user_id: number;
  nim: string;
  program_study: string;
  semester: number;
  full_name?: string | null;
  email?: string | null;
}

export interface LecturerProfile {
  id: number;
  user_id: number;
  nidn: string;
  department: string;
  title: string;
  full_name?: string | null;
  email?: string | null;
}

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  student_profile?: StudentProfile | null;
  lecturer_profile?: LecturerProfile | null;
}

export interface ScheduleItem {
  id: number;
  course_id?: number;
  course_code?: string | null;
  course_name?: string | null;
  day_of_week: string;
  start_time: string;
  end_time: string;
  room: string;
}

export interface Course {
  id: number;
  code: string;
  name: string;
  credits: number;
  semester: number;
  description: string;
  capacity: number;
  lecturer_id?: number | null;
  lecturer_name?: string | null;
  academic_period_id?: number | null;
  enrolled_count: number;
  materials_count: number;
  is_enrolled: boolean;
  schedules: ScheduleItem[];
  created_at: string;
}

export interface CourseMaterial {
  id: number;
  course_id: number;
  author_user_id: number;
  author_name?: string | null;
  author_role?: string | null;
  title: string;
  material_type: MaterialType;
  week_number: number;
  content: string;
  resource_url?: string | null;
  created_at: string;
}

export interface Enrollment {
  id: number;
  student_id: number;
  course_id: number;
  status: string;
  enrolled_at: string;
  course_code?: string | null;
  course_name?: string | null;
  credits?: number | null;
  student_name?: string | null;
  student_nim?: string | null;
}

export interface AttendanceSession {
  id: number;
  course_id: number;
  session_date: string;
  topic: string;
  created_at: string;
  records_count: number;
}

export interface AssessmentGrade {
  id: number;
  course_id: number;
  student_id: number;
  course_code?: string | null;
  course_name?: string | null;
  student_name?: string | null;
  student_nim?: string | null;
  title: string;
  score: number;
  max_score: number;
  letter_grade?: string | null;
  updated_at: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  course_id?: number | null;
  course_code?: string | null;
  author_name?: string | null;
  created_at: string;
}
