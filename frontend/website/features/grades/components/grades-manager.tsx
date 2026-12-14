"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { gradeService } from "@/features/grades/services/grade-service";
import type { AssessmentGrade, Course, StudentProfile } from "@/types";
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

export function GradesManager() {
  const [grades, setGrades] = React.useState<AssessmentGrade[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [students, setStudents] = React.useState<StudentProfile[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);

  const [courseId, setCourseId] = React.useState(0);
  const [studentId, setStudentId] = React.useState(0);
  const [title, setTitle] = React.useState("Midterm Exam");
  const [score, setScore] = React.useState(88);
  const [saving, setSaving] = React.useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const [g, c, s] = await Promise.all([
        gradeService.listGrades(),
        gradeService.listCourses(),
        gradeService.listStudents(),
      ]);
      setGrades(g);
      setCourses(c);
      setStudents(s);
      if (c.length > 0 && courseId === 0) setCourseId(c[0].id);
      if (s.length > 0 && studentId === 0) setStudentId(s[0].id);
    } finally {
      setLoading(false);
    }
  }, [courseId, studentId]);

  React.useEffect(() => {
    let active = true;
    void Promise.all([
      gradeService.listGrades(),
      gradeService.listCourses(),
      gradeService.listStudents(),
    ])
      .then(([g, c, s]) => {
        if (!active) return;
        setGrades(g);
        setCourses(c);
        setStudents(s);
        if (c.length > 0) setCourseId((prev) => (prev === 0 ? c[0].id : prev));
        if (s.length > 0) setStudentId((prev) => (prev === 0 ? s[0].id : prev));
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
    if (!courseId || !studentId) return;
    setSaving(true);
    try {
      await gradeService.createGrade({
        course_id: courseId,
        student_id: studentId,
        title,
        score,
        max_score: 100,
      });
      setOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Grades & Assessments"
        description="Record student assessment scores and letter grades."
        action={
          <Button
            onClick={() => setOpen(true)}
            disabled={courses.length === 0 || students.length === 0}
          >
            <Plus className="size-4" />
            Input Grade
          </Button>
        }
      />

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading grades...</p>
      ) : grades.length === 0 ? (
        <EmptyState
          title="No grades recorded"
          description="Record your first student assessment grade."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Assessment</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Grade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {grades.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell>
                      <div className="font-medium">
                        {g.student_name ?? "Student"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {g.student_nim ?? "—"}
                      </div>
                    </TableCell>
                    <TableCell>
                      {g.course_code ? `${g.course_code} — ${g.course_name}` : g.course_id}
                    </TableCell>
                    <TableCell>{g.title}</TableCell>
                    <TableCell>
                      {g.score} / {g.max_score}
                    </TableCell>
                    <TableCell>
                      <Badge variant="success">{g.letter_grade ?? "—"}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Record Student Grade"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="g-course">Course</Label>
            <Select
              id="g-course"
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
            <Label htmlFor="g-student">Student</Label>
            <Select
              id="g-student"
              value={studentId}
              onChange={(e) => setStudentId(Number(e.target.value))}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nim} — {s.full_name ?? "Student"}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="g-title">Assessment Title</Label>
              <Input
                id="g-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="g-score">Score (0–100)</Label>
              <Input
                id="g-score"
                type="number"
                min={0}
                max={100}
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                required
              />
            </div>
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
              {saving ? "Saving..." : "Save Grade"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
