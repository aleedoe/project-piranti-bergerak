import 'dart:convert';
import 'package:http/http.dart' as http;
import '../errors/api_exception.dart';
import '../storage/session_storage.dart';

class ApiClient {
  final SessionStorage _storage;
  final http.Client _client;

  ApiClient(this._storage, {http.Client? client})
      : _client = client ?? http.Client();

  String get baseUrl => _storage.getApiBaseUrl();

  Map<String, String> _headers({bool hasBody = false}) {
    final headers = <String, String>{};
    if (hasBody) {
      headers['Content-Type'] = 'application/json';
    }
    final token = _storage.getToken();
    if (token != null && token.isNotEmpty) {
      headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  Uri _uri(String path) {
    final normalizedBase =
        baseUrl.endsWith('/') ? baseUrl.substring(0, baseUrl.length - 1) : baseUrl;
    final normalizedPath = path.startsWith('/') ? path : '/$path';
    return Uri.parse('$normalizedBase$normalizedPath');
  }

  dynamic _decodeResponse(http.Response response) {
    if (response.statusCode == 204 || response.body.isEmpty) {
      if (response.statusCode >= 200 && response.statusCode < 300) {
        return null;
      }
      throw ApiException(
        'Request failed with status ${response.statusCode}',
        statusCode: response.statusCode,
      );
    }

    final decoded = jsonDecode(response.body);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return decoded;
    }

    String message = 'Request failed with status ${response.statusCode}';
    if (decoded is Map<String, dynamic>) {
      final err = decoded['error'];
      if (err is Map<String, dynamic> && err['message'] is String) {
        message = err['message'] as String;
      } else if (decoded['detail'] is String) {
        message = decoded['detail'] as String;
      }
    }
    throw ApiException(message, statusCode: response.statusCode);
  }

  Future<dynamic> get(String path) async {
    try {
      final res = await _client
          .get(_uri(path), headers: _headers())
          .timeout(const Duration(seconds: 12));
      return _decodeResponse(res);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException('Network error: $e');
    }
  }

  Future<dynamic> post(String path, {Map<String, dynamic>? body}) async {
    try {
      final res = await _client
          .post(
            _uri(path),
            headers: _headers(hasBody: body != null),
            body: body != null ? jsonEncode(body) : null,
          )
          .timeout(const Duration(seconds: 12));
      return _decodeResponse(res);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException('Network error: $e');
    }
  }

  Future<dynamic> delete(String path) async {
    try {
      final res = await _client
          .delete(_uri(path), headers: _headers())
          .timeout(const Duration(seconds: 12));
      return _decodeResponse(res);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException('Network error: $e');
    }
  }
}
