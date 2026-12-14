import 'package:flutter/foundation.dart';
import '../../../core/errors/api_exception.dart';
import '../../../shared/models/campus_models.dart';
import '../data/auth_service.dart';

class AuthController extends ChangeNotifier {
  final AuthService _authService;

  AuthUser? _user;
  bool _loading = false;
  String? _error;

  AuthController(this._authService) {
    _user = _authService.getCachedUser();
  }

  AuthUser? get user => _user;
  bool get isAuthenticated => _user != null;
  bool get loading => _loading;
  String? get error => _error;

  Future<bool> login(String email, String password) async {
    _loading = true;
    _error = null;
    notifyListeners();
    try {
      final loggedIn = await _authService.login(
        email: email,
        password: password,
      );
      if (loggedIn.role != 'student') {
        await _authService.logout();
        _error = 'Please use the Lecturer Web Portal for lecturer accounts.';
        return false;
      }
      _user = loggedIn;
      return true;
    } on ApiException catch (e) {
      _error = e.message;
      return false;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<bool> register({
    required String email,
    required String fullName,
    required String password,
    required String nim,
    required String programStudy,
  }) async {
    _loading = true;
    _error = null;
    notifyListeners();
    try {
      _user = await _authService.registerStudent(
        email: email,
        fullName: fullName,
        password: password,
        nim: nim,
        programStudy: programStudy,
      );
      return true;
    } on ApiException catch (e) {
      _error = e.message;
      return false;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<void> logout() async {
    await _authService.logout();
    _user = null;
    _error = null;
    notifyListeners();
  }
}
