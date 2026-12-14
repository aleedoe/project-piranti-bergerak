import '../../../core/network/api_client.dart';
import '../../../core/storage/session_storage.dart';
import '../../../shared/models/campus_models.dart';

class AuthService {
  final ApiClient _api;
  final SessionStorage _storage;

  AuthService(this._api, this._storage);

  Future<AuthUser> login({
    required String email,
    required String password,
  }) async {
    final data = await _api.post('/auth/login', body: {
      'email': email.trim(),
      'password': password,
    }) as Map<String, dynamic>;

    final token = data['access_token'] as String;
    final userJson = data['user'] as Map<String, dynamic>;
    await _storage.saveToken(token);
    await _storage.saveUserJson(userJson);
    return AuthUser.fromJson(userJson);
  }

  Future<AuthUser> registerStudent({
    required String email,
    required String fullName,
    required String password,
    required String nim,
    required String programStudy,
  }) async {
    final data = await _api.post('/auth/register', body: {
      'email': email.trim(),
      'full_name': fullName.trim(),
      'password': password,
      'role': 'student',
      'nim': nim.trim(),
      'program_study': programStudy.trim(),
      'semester': 1,
    }) as Map<String, dynamic>;

    final token = data['access_token'] as String;
    final userJson = data['user'] as Map<String, dynamic>;
    await _storage.saveToken(token);
    await _storage.saveUserJson(userJson);
    return AuthUser.fromJson(userJson);
  }

  AuthUser? getCachedUser() {
    final token = _storage.getToken();
    final json = _storage.getUserJson();
    if (token == null || json == null) return null;
    return AuthUser.fromJson(json);
  }

  Future<AuthUser> fetchMe() async {
    final json = await _api.get('/auth/me') as Map<String, dynamic>;
    await _storage.saveUserJson(json);
    return AuthUser.fromJson(json);
  }

  Future<void> logout() => _storage.clearSession();
}
