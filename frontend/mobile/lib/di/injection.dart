import 'package:shared_preferences/shared_preferences.dart';
import '../core/network/api_client.dart';
import '../core/storage/session_storage.dart';
import '../features/auth/data/auth_service.dart';
import '../features/auth/presentation/auth_controller.dart';
import '../features/courses/data/course_service.dart';

class AppDependencies {
  final SessionStorage storage;
  final ApiClient apiClient;
  final AuthService authService;
  final CourseService courseService;
  final AuthController authController;

  AppDependencies._({
    required this.storage,
    required this.apiClient,
    required this.authService,
    required this.courseService,
    required this.authController,
  });

  static Future<AppDependencies> init() async {
    final prefs = await SharedPreferences.getInstance();
    final storage = SessionStorage(prefs);
    final apiClient = ApiClient(storage);
    final authService = AuthService(apiClient, storage);
    final courseService = CourseService(apiClient);
    final authController = AuthController(authService);

    return AppDependencies._(
      storage: storage,
      apiClient: apiClient,
      authService: authService,
      courseService: courseService,
      authController: authController,
    );
  }
}
