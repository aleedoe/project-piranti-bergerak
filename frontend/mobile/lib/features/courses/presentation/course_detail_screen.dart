import 'package:flutter/material.dart';
import '../../../core/errors/api_exception.dart';
import '../../../di/injection.dart';
import '../../../shared/models/campus_models.dart';
import '../../../shared/widgets/campus_widgets.dart';

class CourseDetailScreen extends StatefulWidget {
  final AppDependencies deps;
  final Course course;

  const CourseDetailScreen({
    super.key,
    required this.deps,
    required this.course,
  });

  @override
  State<CourseDetailScreen> createState() => _CourseDetailScreenState();
}

class _CourseDetailScreenState extends State<CourseDetailScreen> {
  late Course _course;
  List<CourseMaterial> _materials = [];
  bool _loading = true;
  bool _mutatingEnrollment = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _course = widget.course;
    _loadMaterials();
  }

  Future<void> _loadMaterials() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final list = await widget.deps.courseService.fetchMaterials(_course.id);
      if (!mounted) return;
      setState(() => _materials = list);
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _toggleEnrollment() async {
    setState(() => _mutatingEnrollment = true);
    try {
      if (_course.isEnrolled) {
        await widget.deps.courseService.dropCourse(_course.id);
      } else {
        await widget.deps.courseService.enrollCourse(_course.id);
      }
      final updatedList = await widget.deps.courseService.fetchCourses();
      final fresh = updatedList.where((c) => c.id == _course.id).firstOrNull;
      if (!mounted) return;
      if (fresh != null) {
        setState(() => _course = fresh);
      }
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            _course.isEnrolled
                ? 'Enrolled in ${_course.code}'
                : 'Dropped ${_course.code}',
          ),
        ),
      );
    } on ApiException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.message)),
      );
    } finally {
      if (mounted) setState(() => _mutatingEnrollment = false);
    }
  }

  Future<void> _openInputMaterialSheet() async {
    final titleCtrl = TextEditingController();
    final contentCtrl = TextEditingController();
    final urlCtrl = TextEditingController();
    String selectedType = 'note';
    int weekNumber = 1;
    bool saving = false;
    String? formError;

    const types = ['note', 'slide', 'reading', 'assignment', 'video', 'link'];

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setSheetState) {
            return Padding(
              padding: EdgeInsets.only(
                left: 20,
                right: 20,
                top: 20,
                bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      'Input Course Material',
                      style: Theme.of(ctx).textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${_course.code} — ${_course.name}',
                      style: TextStyle(color: Colors.grey.shade600),
                    ),
                    const SizedBox(height: 16),
                    if (formError != null) ...[
                      Text(
                        formError!,
                        style: TextStyle(color: Colors.red.shade700),
                      ),
                      const SizedBox(height: 8),
                    ],
                    TextField(
                      controller: titleCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Material Title',
                        hintText: 'e.g., Week 2 Lecture Notes',
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          flex: 2,
                          child: DropdownButtonFormField<String>(
                            initialValue: selectedType,
                            decoration: const InputDecoration(labelText: 'Type'),
                            items: types
                                .map(
                                  (t) => DropdownMenuItem(
                                    value: t,
                                    child: Text(t.toUpperCase()),
                                  ),
                                )
                                .toList(),
                            onChanged: (v) {
                              if (v != null) {
                                setSheetState(() => selectedType = v);
                              }
                            },
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: DropdownButtonFormField<int>(
                            initialValue: weekNumber,
                            decoration: const InputDecoration(labelText: 'Week'),
                            items: List.generate(
                              16,
                              (i) => DropdownMenuItem(
                                value: i + 1,
                                child: Text('W${i + 1}'),
                              ),
                            ),
                            onChanged: (v) {
                              if (v != null) {
                                setSheetState(() => weekNumber = v);
                              }
                            },
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: contentCtrl,
                      maxLines: 3,
                      decoration: const InputDecoration(
                        labelText: 'Material Notes / Description',
                        hintText: 'Write summary, topics, or key takeaways...',
                      ),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: urlCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Resource URL (optional)',
                        hintText: 'https://...',
                      ),
                    ),
                    const SizedBox(height: 16),
                    FilledButton.icon(
                      onPressed: saving
                          ? null
                          : () async {
                              if (titleCtrl.text.trim().length < 2) {
                                setSheetState(
                                  () => formError =
                                      'Title must be at least 2 characters.',
                                );
                                return;
                              }
                              setSheetState(() {
                                saving = true;
                                formError = null;
                              });
                              try {
                                await widget.deps.courseService.createMaterial(
                                  _course.id,
                                  title: titleCtrl.text,
                                  materialType: selectedType,
                                  weekNumber: weekNumber,
                                  content: contentCtrl.text,
                                  resourceUrl: urlCtrl.text,
                                );
                                if (ctx.mounted) Navigator.pop(ctx);
                                await _loadMaterials();
                              } on ApiException catch (e) {
                                setSheetState(() {
                                  saving = false;
                                  formError = e.message;
                                });
                              }
                            },
                      icon: const Icon(Icons.upload_file),
                      label: Text(saving ? 'Submitting...' : 'Submit Material'),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );

    titleCtrl.dispose();
    contentCtrl.dispose();
    urlCtrl.dispose();
  }

  Future<void> _deleteMaterial(CourseMaterial mat) async {
    try {
      await widget.deps.courseService.deleteMaterial(_course.id, mat.id);
      await _loadMaterials();
    } on ApiException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.message)),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final currentUserId = widget.deps.authController.user?.id;
    final scheme = Theme.of(context).colorScheme;

    return Scaffold(
      appBar: AppBar(
        title: Text(_course.code),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _openInputMaterialSheet,
        icon: const Icon(Icons.add),
        label: const Text('Input Material'),
      ),
      body: RefreshIndicator(
        onRefresh: _loadMaterials,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 96),
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        InfoChip(
                          label: _course.code,
                          backgroundColor: scheme.primaryContainer,
                          textColor: scheme.onPrimaryContainer,
                        ),
                        const SizedBox(width: 8),
                        InfoChip(label: '${_course.credits} SKS'),
                        const SizedBox(width: 8),
                        InfoChip(
                          label:
                              '${_course.enrolledCount}/${_course.capacity} seats',
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Text(
                      _course.name,
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                    ),
                    if (_course.lecturerName != null) ...[
                      const SizedBox(height: 4),
                      Text(
                        'Lecturer: ${_course.lecturerName}',
                        style: TextStyle(color: Colors.grey.shade700),
                      ),
                    ],
                    if (_course.description.isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Text(
                        _course.description,
                        style: TextStyle(color: Colors.grey.shade600),
                      ),
                    ],
                    if (_course.schedules.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      ..._course.schedules.map(
                        (s) => Row(
                          children: [
                            const Icon(Icons.schedule, size: 16),
                            const SizedBox(width: 6),
                            Text(
                              '${s.dayOfWeek} · ${s.startTime}-${s.endTime} (${s.room})',
                              style: const TextStyle(fontSize: 13),
                            ),
                          ],
                        ),
                      ),
                    ],
                    const SizedBox(height: 14),
                    SizedBox(
                      width: double.infinity,
                      child: _course.isEnrolled
                          ? OutlinedButton.icon(
                              onPressed:
                                  _mutatingEnrollment ? null : _toggleEnrollment,
                              icon: const Icon(Icons.check_circle_outline),
                              label: Text(
                                _mutatingEnrollment
                                    ? 'Updating...'
                                    : 'Enrolled (Tap to Drop)',
                              ),
                            )
                          : FilledButton.icon(
                              onPressed:
                                  _mutatingEnrollment ? null : _toggleEnrollment,
                              icon: const Icon(Icons.add_circle_outline),
                              label: Text(
                                _mutatingEnrollment
                                    ? 'Enrolling...'
                                    : 'Enroll in Course (KRS)',
                              ),
                            ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 20),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Course Materials (${_materials.length})',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                ),
                TextButton.icon(
                  onPressed: _openInputMaterialSheet,
                  icon: const Icon(Icons.add, size: 18),
                  label: const Text('Add'),
                ),
              ],
            ),
            const SizedBox(height: 8),
            if (_loading)
              const Padding(
                padding: EdgeInsets.all(24),
                child: Center(child: CircularProgressIndicator()),
              )
            else if (_error != null)
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Text(_error!, style: const TextStyle(color: Colors.red)),
                ),
              )
            else if (_materials.isEmpty)
              EmptyStateView(
                icon: Icons.menu_book_outlined,
                title: 'No course materials yet',
                subtitle:
                    'Tap "Input Material" to add study notes, slides, or resource links.',
                action: FilledButton.icon(
                  onPressed: _openInputMaterialSheet,
                  icon: const Icon(Icons.add),
                  label: const Text('Input First Material'),
                ),
              )
            else
              ..._materials.map((mat) {
                final isMine = mat.authorUserId == currentUserId;
                final isStudent = mat.authorRole == 'student';
                return Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            InfoChip(
                              label: 'Week ${mat.weekNumber}',
                              backgroundColor: scheme.secondaryContainer,
                              textColor: scheme.onSecondaryContainer,
                            ),
                            const SizedBox(width: 6),
                            InfoChip(label: mat.materialType.toUpperCase()),
                            const SizedBox(width: 6),
                            InfoChip(
                              label: isStudent ? 'Student' : 'Lecturer',
                              backgroundColor: isStudent
                                  ? Colors.green.shade50
                                  : Colors.blue.shade50,
                              textColor: isStudent
                                  ? Colors.green.shade800
                                  : Colors.blue.shade800,
                            ),
                            const Spacer(),
                            if (isMine)
                              IconButton(
                                icon: const Icon(Icons.delete_outline, size: 20),
                                onPressed: () => _deleteMaterial(mat),
                                tooltip: 'Delete material',
                              ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Text(
                          mat.title,
                          style: const TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        if (mat.content.isNotEmpty) ...[
                          const SizedBox(height: 4),
                          Text(
                            mat.content,
                            style: TextStyle(
                              fontSize: 13,
                              color: Colors.grey.shade700,
                            ),
                          ),
                        ],
                        if (mat.resourceUrl != null &&
                            mat.resourceUrl!.isNotEmpty) ...[
                          const SizedBox(height: 6),
                          Text(
                            mat.resourceUrl!,
                            style: TextStyle(
                              fontSize: 12,
                              color: scheme.primary,
                              decoration: TextDecoration.underline,
                            ),
                          ),
                        ],
                        const SizedBox(height: 6),
                        Text(
                          'By ${mat.authorName ?? 'User'}',
                          style: TextStyle(
                            fontSize: 11,
                            color: Colors.grey.shade500,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              }),
          ],
        ),
      ),
    );
  }
}
