import 'package:flutter/material.dart';
import 'core/config/app_config.dart';
import 'core/theme/app_theme.dart';
import 'di/injection.dart';
import 'features/auth/presentation/login_screen.dart';
import 'features/dashboard/presentation/student_shell.dart';

Future<void> bootstrap() async {
  WidgetsFlutterBinding.ensureInitialized();
  final deps = await AppDependencies.init();
  runApp(CampusStudentApp(deps: deps));
}

class CampusStudentApp extends StatelessWidget {
  final AppDependencies deps;

  const CampusStudentApp({super.key, required this.deps});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: AppConfig.appName,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      home: ListenableBuilder(
        listenable: deps.authController,
        builder: (context, _) {
          if (deps.authController.isAuthenticated) {
            return StudentShell(deps: deps);
          }
          return LoginScreen(deps: deps);
        },
      ),
    );
  }
}
