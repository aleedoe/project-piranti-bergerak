import 'package:flutter/material.dart';
import '../../../core/errors/api_exception.dart';
import '../../../di/injection.dart';
import '../../../shared/models/campus_models.dart';
import '../../../shared/widgets/campus_widgets.dart';
import 'course_detail_screen.dart';

class CoursesTab extends StatefulWidget {
  final AppDependencies deps;

  const CoursesTab({super.key, required this.deps});

  @override
  State<CoursesTab> createState() => _CoursesTabState();
}

class _CoursesTabState extends State<CoursesTab>
    with SingleTickerProviderStateMixin {
  late final TabController _tabController;
  final _searchCtrl = TextEditingController();

  List<Course> _courses = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _loadCourses();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadCourses() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final list = await widget.deps.courseService.fetchCourses(
        search: _searchCtrl.text,
      );
      if (!mounted) return;
      setState(() => _courses = list);
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _toggleEnroll(Course course) async {
    try {
      if (course.isEnrolled) {
        await widget.deps.courseService.dropCourse(course.id);
      } else {
        await widget.deps.courseService.enrollCourse(course.id);
      }
      await _loadCourses();
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            course.isEnrolled
                ? 'Dropped ${course.code}'
                : 'Enrolled in ${course.code}',
          ),
        ),
      );
    } on ApiException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.message)),
      );
    }
  }

  Future<void> _openCourse(Course course) async {
    await Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => CourseDetailScreen(deps: widget.deps, course: course),
      ),
    );
    await _loadCourses();
  }

  Widget _buildCourseList(List<Course> items, {required bool isMyCourses}) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (_error != null) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(_error!, style: const TextStyle(color: Colors.red)),
            const SizedBox(height: 8),
            FilledButton(onPressed: _loadCourses, child: const Text('Retry')),
          ],
        ),
      );
    }
    if (items.isEmpty) {
      return EmptyStateView(
        icon: Icons.school_outlined,
        title: isMyCourses ? 'No enrolled courses yet' : 'No courses available',
        subtitle: isMyCourses
            ? 'Switch to "Course Catalog (KRS)" to enroll in courses, then tap a course to input materials.'
            : 'Ask a lecturer to create courses on the web portal.',
      );
    }

    return RefreshIndicator(
      onRefresh: _loadCourses,
      child: ListView.builder(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
        itemCount: items.length,
        itemBuilder: (context, index) {
          final course = items[index];
          final scheme = Theme.of(context).colorScheme;
          return Card(
            margin: const EdgeInsets.only(bottom: 12),
            child: InkWell(
              borderRadius: BorderRadius.circular(14),
              onTap: () => _openCourse(course),
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        InfoChip(
                          label: course.code,
                          backgroundColor: scheme.primaryContainer,
                          textColor: scheme.onPrimaryContainer,
                        ),
                        const SizedBox(width: 6),
                        InfoChip(label: '${course.credits} SKS'),
                        const SizedBox(width: 6),
                        InfoChip(label: '${course.materialsCount} Materials'),
                        const Spacer(),
                        if (course.isEnrolled)
                          InfoChip(
                            label: 'Enrolled',
                            backgroundColor: Colors.green.shade50,
                            textColor: Colors.green.shade800,
                          ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(
                      course.name,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    if (course.lecturerName != null) ...[
                      const SizedBox(height: 2),
                      Text(
                        course.lecturerName!,
                        style: TextStyle(
                          fontSize: 13,
                          color: Colors.grey.shade600,
                        ),
                      ),
                    ],
                    if (course.schedules.isNotEmpty) ...[
                      const SizedBox(height: 6),
                      Text(
                        '${course.schedules.first.dayOfWeek} · ${course.schedules.first.startTime}-${course.schedules.first.endTime} (${course.schedules.first.room})',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.grey.shade700,
                        ),
                      ),
                    ],
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        OutlinedButton.icon(
                          onPressed: () => _openCourse(course),
                          icon: const Icon(Icons.menu_book, size: 16),
                          label: const Text('Materials'),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: course.isEnrolled
                              ? OutlinedButton(
                                  onPressed: () => _toggleEnroll(course),
                                  child: const Text('Drop Course'),
                                )
                              : FilledButton(
                                  onPressed: () => _toggleEnroll(course),
                                  child: const Text('Enroll (KRS)'),
                                ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final myCourses = _courses.where((c) => c.isEnrolled).toList();

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
          child: TextField(
            controller: _searchCtrl,
            onSubmitted: (_) => _loadCourses(),
            decoration: InputDecoration(
              hintText: 'Search course code or title...',
              prefixIcon: const Icon(Icons.search),
              suffixIcon: IconButton(
                icon: const Icon(Icons.refresh),
                onPressed: _loadCourses,
              ),
            ),
          ),
        ),
        TabBar(
          controller: _tabController,
          tabs: [
            Tab(text: 'My Courses (${myCourses.length})'),
            Tab(text: 'Catalog / KRS (${_courses.length})'),
          ],
        ),
        Expanded(
          child: TabBarView(
            controller: _tabController,
            children: [
              _buildCourseList(myCourses, isMyCourses: true),
              _buildCourseList(_courses, isMyCourses: false),
            ],
          ),
        ),
      ],
    );
  }
}
