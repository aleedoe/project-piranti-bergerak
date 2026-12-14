import 'package:flutter/material.dart';
import '../../../di/injection.dart';
import '../../../shared/models/campus_models.dart';
import '../../../shared/widgets/campus_widgets.dart';

class ScheduleTab extends StatefulWidget {
  final AppDependencies deps;

  const ScheduleTab({super.key, required this.deps});

  @override
  State<ScheduleTab> createState() => _ScheduleTabState();
}

class _ScheduleTabState extends State<ScheduleTab> {
  List<ScheduleItem> _schedules = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await widget.deps.courseService.fetchMySchedules();
      if (!mounted) return;
      setState(() => _schedules = list);
    } catch (_) {
      // Ignore transient error
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (_schedules.isEmpty) {
      return const EmptyStateView(
        icon: Icons.calendar_today_outlined,
        title: 'No class schedules yet',
        subtitle: 'Enroll in courses on the Courses tab to see your weekly timetable.',
      );
    }

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _schedules.length,
        itemBuilder: (context, index) {
          final item = _schedules[index];
          return Card(
            margin: const EdgeInsets.only(bottom: 10),
            child: ListTile(
              leading: const CircleAvatar(child: Icon(Icons.schedule)),
              title: Text(
                '${item.courseCode ?? ''} — ${item.courseName ?? 'Course'}',
              ),
              subtitle: Text(
                '${item.dayOfWeek} · ${item.startTime}–${item.endTime}\nRoom: ${item.room}',
              ),
              isThreeLine: true,
            ),
          );
        },
      ),
    );
  }
}
