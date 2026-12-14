import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../config/app_config.dart';

class SessionStorage {
  static const _tokenKey = 'campus_student_token';
  static const _userKey = 'campus_student_user';
  static const _apiUrlKey = 'campus_api_base_url';

  final SharedPreferences _prefs;

  SessionStorage(this._prefs);

  String? getToken() => _prefs.getString(_tokenKey);

  Future<void> saveToken(String token) => _prefs.setString(_tokenKey, token);

  Map<String, dynamic>? getUserJson() {
    final raw = _prefs.getString(_userKey);
    if (raw == null || raw.isEmpty) return null;
    try {
      return jsonDecode(raw) as Map<String, dynamic>;
    } catch (_) {
      return null;
    }
  }

  Future<void> saveUserJson(Map<String, dynamic> user) =>
      _prefs.setString(_userKey, jsonEncode(user));

  Future<void> clearSession() async {
    await _prefs.remove(_tokenKey);
    await _prefs.remove(_userKey);
  }

  String getApiBaseUrl() =>
      _prefs.getString(_apiUrlKey) ?? AppConfig.defaultApiBaseUrl;

  Future<void> setApiBaseUrl(String url) =>
      _prefs.setString(_apiUrlKey, url.trim());
}
