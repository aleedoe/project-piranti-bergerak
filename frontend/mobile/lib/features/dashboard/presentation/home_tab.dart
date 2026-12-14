import 'package:flutter/material.dart';
import '../../../di/injection.dart';
import '../../../shared/models/campus_models.dart';
import '../../courses/presentation/course_detail_screen.dart';

class HomeTab extends StatefulWidget {
  final AppDependencies deps;
  final VoidCallback onNavigateToCourses;

  const HomeTab({
    super.key,
    required this.deps,
    required this.onNavigateToCourses,
  });

  @override
  State<HomeTab> createState() => _HomeTabState();
}

class _HomeTabState extends State<HomeTab> {
  List<Course> _courses = [];
  List<Announcement> _announcements = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadDashboard();
  }

  Future<void> _loadDashboard() async {
    setState(() => _loading = true);
    try {
      final results = await Future.wait([
        widget.deps.courseService.fetchCourses(),
        widget.deps.courseService.fetchAnnouncements(),
      ]);
      if (!mounted) return;
      setState(() {
        _courses = results[0] as List<Course>;
        _announcements = results[1] as List<Announcement>;
      });
    } catch (_) {
      // Handled gracefully with cached empty list
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = widget.deps.authController.user;
    final enrolled = _courses.where((c) => c.isEnrolled).toList();
    final totalCredits = enrolled.fold<int>(0, (sum, c) => sum + c.credits);
    final scheme = Theme.of(context).colorScheme;

    return RefreshIndicator(
      onRefresh: _loadDashboard,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: scheme.primary,
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Welcome, ${user?.fullName ?? 'Student'}',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 19,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'NIM ${user?.studentProfile?.nim ?? '—'} · ${user?.studentProfile?.programStudy ?? 'Informatics'}',
                    style: TextStyle(
                      color: Colors.white.withValues(alpha: 0.85),
                      fontSize: 13,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      _MetricPill(
                        label: 'Enrolled Courses',
                        value: _loading ? '—' : '${enrolled.length}',
                      ),
                      const SizedBox(width: 12),
                      _MetricPill(
                        label: 'Total SKS',
                        value: _loading ? '—' : '$totalCredits',
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'My Enrolled Courses',
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
              ),
              TextButton(
                onPressed: widget.onNavigateToCourses,
                child: const Text('Input / Browse KRS'),
              ),
            ],
          ),
          if (_loading)
            const Padding(
              padding: EdgeInsets.all(20),
              child: Center(child: CircularProgressIndicator()),
            )
          else if (enrolled.isEmpty)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    const Text('You have not enrolled in any courses yet.'),
                    const SizedBox(height: 10),
                    FilledButton(
                      onPressed: widget.onNavigateToCourses,
                      child: const Text('Open Course Catalog (KRS)'),
                    ),
                  ],
                ),
              ),
            )
          else
            ...enrolled.map(
              (c) => Card(
                margin: const EdgeInsets.only(bottom: 10),
                child: ListTile(
                  title: Text('${c.code} — ${c.name}'),
                  subtitle: Text(
                    '${c.credits} SKS · ${c.materialsCount} materials',
                  ),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () async {
                    await Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) =>
                            CourseDetailScreen(deps: widget.deps, course: c),
                      ),
                    );
                    await _loadDashboard();
                  },
                ),
              ),
            ),
          const SizedBox(height: 16),
          Text(
            'Campus Announcements',
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
          ),
          const SizedBox(height: 8),
          if (_announcements.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(16),
                child: Text('No campus announcements right now.'),
              ),
            )
          else
            ..._announcements.map(
              (ann) => Card(
                margin: const EdgeInsets.only(bottom: 10),
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        ann.title,
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        ann.content,
                        style: TextStyle(
                          fontSize: 13,
                          color: Colors.grey.shade700,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _MetricPill extends StatelessWidget {
  final String label;
  final String value;

  const _MetricPill({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.16),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              value,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            Text(
              label,
              style: TextStyle(
                color: Colors.white.withValues(alpha: 0.85),
                fontSize: 12,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
