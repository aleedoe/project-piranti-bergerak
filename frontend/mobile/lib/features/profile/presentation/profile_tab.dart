import 'package:flutter/material.dart';
import '../../../di/injection.dart';

class ProfileTab extends StatelessWidget {
  final AppDependencies deps;

  const ProfileTab({super.key, required this.deps});

  Future<void> _editApiUrl(BuildContext context) async {
    final ctrl = TextEditingController(text: deps.storage.getApiBaseUrl());
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Backend API URL'),
        content: TextField(
          controller: ctrl,
          decoration: const InputDecoration(labelText: 'Base URL'),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () async {
              await deps.storage.setApiBaseUrl(ctrl.text);
              if (ctx.mounted) Navigator.pop(ctx);
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
    ctrl.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final user = deps.authController.user;
    final profile = user?.studentProfile;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  user?.fullName ?? 'Student',
                  style: Theme.of(context).textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                ),
                const SizedBox(height: 4),
                Text(
                  user?.email ?? '',
                  style: TextStyle(color: Colors.grey.shade600),
                ),
                const Divider(height: 24),
                _RowItem(label: 'NIM', value: profile?.nim ?? '—'),
                const SizedBox(height: 8),
                _RowItem(
                  label: 'Program Study',
                  value: profile?.programStudy ?? '—',
                ),
                const SizedBox(height: 8),
                _RowItem(
                  label: 'Semester',
                  value: '${profile?.semester ?? '—'}',
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: ListTile(
            leading: const Icon(Icons.dns_outlined),
            title: const Text('Backend Server URL'),
            subtitle: Text(deps.storage.getApiBaseUrl()),
            trailing: const Icon(Icons.edit_outlined),
            onTap: () => _editApiUrl(context),
          ),
        ),
        const SizedBox(height: 16),
        OutlinedButton.icon(
          onPressed: () => deps.authController.logout(),
          icon: const Icon(Icons.logout),
          label: const Text('Sign Out'),
        ),
      ],
    );
  }
}

class _RowItem extends StatelessWidget {
  final String label;
  final String value;

  const _RowItem({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: TextStyle(color: Colors.grey.shade600)),
        Text(value, style: const TextStyle(fontWeight: FontWeight.w600)),
      ],
    );
  }
}
