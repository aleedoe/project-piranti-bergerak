class StudentProfile {
  final int id;
  final int userId;
  final String nim;
  final String programStudy;
  final int semester;

  StudentProfile({
    required this.id,
    required this.userId,
    required this.nim,
    required this.programStudy,
    required this.semester,
  });

  factory StudentProfile.fromJson(Map<String, dynamic> json) {
    return StudentProfile(
      id: (json['id'] as num).toInt(),
      userId: (json['user_id'] as num).toInt(),
      nim: json['nim'] as String? ?? '',
      programStudy: json['program_study'] as String? ?? 'Informatics',
      semester: (json['semester'] as num?)?.toInt() ?? 1,
    );
  }
}

class AuthUser {
  final int id;
  final String email;
  final String fullName;
  final String role;
  final StudentProfile? studentProfile;

  AuthUser({
    required this.id,
    required this.email,
    required this.fullName,
    required this.role,
    this.studentProfile,
  });

  factory AuthUser.fromJson(Map<String, dynamic> json) {
    final sp = json['student_profile'];
    return AuthUser(
      id: (json['id'] as num).toInt(),
      email: json['email'] as String? ?? '',
      fullName: json['full_name'] as String? ?? '',
      role: json['role'] as String? ?? 'student',
      studentProfile: sp is Map<String, dynamic>
          ? StudentProfile.fromJson(sp)
          : null,
    );
  }
}

class ScheduleItem {
  final int id;
  final int? courseId;
  final String? courseCode;
  final String? courseName;
  final String dayOfWeek;
  final String startTime;
  final String endTime;
  final String room;

  ScheduleItem({
    required this.id,
    this.courseId,
    this.courseCode,
    this.courseName,
    required this.dayOfWeek,
    required this.startTime,
    required this.endTime,
    required this.room,
  });

  factory ScheduleItem.fromJson(Map<String, dynamic> json) {
    return ScheduleItem(
      id: (json['id'] as num).toInt(),
      courseId: (json['course_id'] as num?)?.toInt(),
      courseCode: json['course_code'] as String?,
      courseName: json['course_name'] as String?,
      dayOfWeek: json['day_of_week'] as String? ?? '',
      startTime: json['start_time'] as String? ?? '',
      endTime: json['end_time'] as String? ?? '',
      room: json['room'] as String? ?? '',
    );
  }
}

class Course {
  final int id;
  final String code;
  final String name;
  final int credits;
  final int semester;
  final String description;
  final int capacity;
  final String? lecturerName;
  final int enrolledCount;
  final int materialsCount;
  final bool isEnrolled;
  final List<ScheduleItem> schedules;

  Course({
    required this.id,
    required this.code,
    required this.name,
    required this.credits,
    required this.semester,
    required this.description,
    required this.capacity,
    this.lecturerName,
    required this.enrolledCount,
    required this.materialsCount,
    required this.isEnrolled,
    required this.schedules,
  });

  factory Course.fromJson(Map<String, dynamic> json) {
    final rawSchedules = json['schedules'] as List<dynamic>? ?? [];
    return Course(
      id: (json['id'] as num).toInt(),
      code: json['code'] as String? ?? '',
      name: json['name'] as String? ?? '',
      credits: (json['credits'] as num?)?.toInt() ?? 3,
      semester: (json['semester'] as num?)?.toInt() ?? 1,
      description: json['description'] as String? ?? '',
      capacity: (json['capacity'] as num?)?.toInt() ?? 40,
      lecturerName: json['lecturer_name'] as String?,
      enrolledCount: (json['enrolled_count'] as num?)?.toInt() ?? 0,
      materialsCount: (json['materials_count'] as num?)?.toInt() ?? 0,
      isEnrolled: json['is_enrolled'] as bool? ?? false,
      schedules: rawSchedules
          .whereType<Map<String, dynamic>>()
          .map(ScheduleItem.fromJson)
          .toList(),
    );
  }
}

class CourseMaterial {
  final int id;
  final int courseId;
  final int authorUserId;
  final String? authorName;
  final String? authorRole;
  final String title;
  final String materialType;
  final int weekNumber;
  final String content;
  final String? resourceUrl;
  final String createdAt;

  CourseMaterial({
    required this.id,
    required this.courseId,
    required this.authorUserId,
    this.authorName,
    this.authorRole,
    required this.title,
    required this.materialType,
    required this.weekNumber,
    required this.content,
    this.resourceUrl,
    required this.createdAt,
  });

  factory CourseMaterial.fromJson(Map<String, dynamic> json) {
    return CourseMaterial(
      id: (json['id'] as num).toInt(),
      courseId: (json['course_id'] as num).toInt(),
      authorUserId: (json['author_user_id'] as num).toInt(),
      authorName: json['author_name'] as String?,
      authorRole: json['author_role'] as String?,
      title: json['title'] as String? ?? '',
      materialType: json['material_type'] as String? ?? 'note',
      weekNumber: (json['week_number'] as num?)?.toInt() ?? 1,
      content: json['content'] as String? ?? '',
      resourceUrl: json['resource_url'] as String?,
      createdAt: json['created_at'] as String? ?? '',
    );
  }
}

class Announcement {
  final int id;
  final String title;
  final String content;
  final String? authorName;

  Announcement({
    required this.id,
    required this.title,
    required this.content,
    this.authorName,
  });

  factory Announcement.fromJson(Map<String, dynamic> json) {
    return Announcement(
      id: (json['id'] as num).toInt(),
      title: json['title'] as String? ?? '',
      content: json['content'] as String? ?? '',
      authorName: json['author_name'] as String?,
    );
  }
}
