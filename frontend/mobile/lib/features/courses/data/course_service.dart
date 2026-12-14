import '../../../core/network/api_client.dart';
import '../../../shared/models/campus_models.dart';

class CourseService {
  final ApiClient _api;

  CourseService(this._api);

  Future<List<Course>> fetchCourses({String? search}) async {
    final query = (search != null && search.trim().isNotEmpty)
        ? '?search=${Uri.encodeQueryComponent(search.trim())}'
        : '';
    final list = await _api.get('/courses$query') as List<dynamic>;
    return list
        .whereType<Map<String, dynamic>>()
        .map(Course.fromJson)
        .toList();
  }

  Future<void> enrollCourse(int courseId) async {
    await _api.post('/enrollments', body: {'course_id': courseId});
  }

  Future<void> dropCourse(int courseId) async {
    await _api.delete('/enrollments/$courseId');
  }

  Future<List<CourseMaterial>> fetchMaterials(int courseId) async {
    final list = await _api.get('/courses/$courseId/materials') as List<dynamic>;
    return list
        .whereType<Map<String, dynamic>>()
        .map(CourseMaterial.fromJson)
        .toList();
  }

  Future<CourseMaterial> createMaterial(
    int courseId, {
    required String title,
    required String materialType,
    required int weekNumber,
    required String content,
    String? resourceUrl,
  }) async {
    final json = await _api.post('/courses/$courseId/materials', body: {
      'title': title.trim(),
      'material_type': materialType,
      'week_number': weekNumber,
      'content': content.trim(),
      if (resourceUrl != null && resourceUrl.trim().isNotEmpty)
        'resource_url': resourceUrl.trim(),
    }) as Map<String, dynamic>;
    return CourseMaterial.fromJson(json);
  }

  Future<void> deleteMaterial(int courseId, int materialId) async {
    await _api.delete('/courses/$courseId/materials/$materialId');
  }

  Future<List<ScheduleItem>> fetchMySchedules() async {
    final list = await _api.get('/schedules?my_only=true') as List<dynamic>;
    return list
        .whereType<Map<String, dynamic>>()
        .map(ScheduleItem.fromJson)
        .toList();
  }

  Future<List<Announcement>> fetchAnnouncements() async {
    final list = await _api.get('/announcements') as List<dynamic>;
    return list
        .whereType<Map<String, dynamic>>()
        .map(Announcement.fromJson)
        .toList();
  }
}
