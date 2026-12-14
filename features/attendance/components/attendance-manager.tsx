"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { attendanceService } from "@/features/attendance/services/attendance-service";
import type { AttendanceSession, Course } from "@/types";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function AttendanceManager() {
  const [sessions, setSessions] = React.useState<AttendanceSession[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);

  const [courseId, setCourseId] = React.useState(0);
  const [sessionDate, setSessionDate] = React.useState(
    new Date().toISOString().slice(0, 10)
  );
  const [topic, setTopic] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const [sess, crs] = await Promise.all([
        attendanceService.listSessions(),
        attendanceService.listCourses(),
      ]);
      setSessions(sess);
      setCourses(crs);
      if (crs.length > 0 && courseId === 0) {
        setCourseId(crs[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  React.useEffect(() => {
    let active = true;
    void Promise.all([
      attendanceService.listSessions(),
      attendanceService.listCourses(),
    ])
      .then(([sess, crs]) => {
        if (!active) return;
        setSessions(sess);
        setCourses(crs);
        if (crs.length > 0) {
          setCourseId((prev) => (prev === 0 ? crs[0].id : prev));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!courseId || !topic.trim()) return;
    setSaving(true);
    try {
      await attendanceService.createSession({
        course_id: courseId,
        session_date: sessionDate,
        topic,
      });
      setTopic("");
      setOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  const courseById = React.useMemo(
    () => new Map(courses.map((c) => [c.id, c])),
    [courses]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Sessions"
        description="Log lecture meetings and track course attendance sessions."
        action={
          <Button
            onClick={() => setOpen(true)}
            disabled={courses.length === 0}
          >
            <Plus className="size-4" />
            New Session
          </Button>
        }
      />

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading sessions...</p>
      ) : sessions.length === 0 ? (
        <EmptyState
          title="No attendance sessions yet"
          description="Create an attendance session for one of your active courses."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Topic</TableHead>
                  <TableHead>Records</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.map((s) => {
                  const c = courseById.get(s.course_id);
                  return (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-xs">
                        {s.session_date}
                      </TableCell>
                      <TableCell>
                        {c ? `${c.code} — ${c.name}` : `Course #${s.course_id}`}
                      </TableCell>
                      <TableCell className="font-medium">{s.topic}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {s.records_count} recorded
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create Attendance Session"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="att-course">Course</Label>
            <Select
              id="att-course"
              value={courseId}
              onChange={(e) => setCourseId(Number(e.target.value))}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="att-date">Session Date</Label>
            <Input
              id="att-date"
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="att-topic">Topic</Label>
            <Input
              id="att-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Meeting 1: Introduction"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Create Session"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
