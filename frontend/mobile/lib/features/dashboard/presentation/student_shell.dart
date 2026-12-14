import 'package:flutter/material.dart';
import '../../../di/injection.dart';
import '../../courses/presentation/courses_tab.dart';
import '../../profile/presentation/profile_tab.dart';
import '../../schedules/presentation/schedule_tab.dart';
import 'home_tab.dart';

class StudentShell extends StatefulWidget {
  final AppDependencies deps;

  const StudentShell({super.key, required this.deps});

  @override
  State<StudentShell> createState() => _StudentShellState();
}

class _StudentShellState extends State<StudentShell> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final titles = [
      'Student Home',
      'Courses & Materials',
      'My Schedule',
      'Student Profile',
    ];

    final pages = [
      HomeTab(
        deps: widget.deps,
        onNavigateToCourses: () => setState(() => _currentIndex = 1),
      ),
      CoursesTab(deps: widget.deps),
      ScheduleTab(deps: widget.deps),
      ProfileTab(deps: widget.deps),
    ];

    return Scaffold(
      appBar: AppBar(
        title: Text(titles[_currentIndex]),
      ),
      body: pages[_currentIndex],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: (idx) => setState(() => _currentIndex = idx),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.menu_book_outlined),
            selectedIcon: Icon(Icons.menu_book),
            label: 'Courses',
          ),
          NavigationDestination(
            icon: Icon(Icons.calendar_today_outlined),
            selectedIcon: Icon(Icons.calendar_today),
            label: 'Schedule',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline),
            selectedIcon: Icon(Icons.person),
            label: 'Profile',
          ),
        ],
      ),
    );
  }
}
