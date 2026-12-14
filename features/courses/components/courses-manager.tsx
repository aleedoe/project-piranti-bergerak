"use client";

import * as React from "react";
import {
  BookOpen,
  ExternalLink,
  FileText,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { courseService } from "@/features/courses/services/course-service";
import {
  validateCourseInput,
  validateMaterialInput,
} from "@/lib/validations/course";
import type {
  Course,
  CourseMaterial,
  Enrollment,
  MaterialType,
} from "@/types";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const MATERIAL_TYPES: MaterialType[] = [
  "slide",
  "note",
  "reading",
  "assignment",
  "video",
  "link",
];

export function CoursesManager() {
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [search, setSearch] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Create Course Modal
  const [createOpen, setCreateOpen] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [name, setName] = React.useState("");
  const [credits, setCredits] = React.useState(3);
  const [semester, setSemester] = React.useState(5);
  const [capacity, setCapacity] = React.useState(40);
  const [description, setDescription] = React.useState("");
  const [dayOfWeek, setDayOfWeek] = React.useState("Monday");
  const [startTime, setStartTime] = React.useState("08:00");
  const [endTime, setEndTime] = React.useState("10:30");
  const [room, setRoom] = React.useState("Room A-101");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  // Selected Course Detail Modal (Materials + Students)
  const [selectedCourse, setSelectedCourse] = React.useState<Course | null>(
    null
  );
  const [activeTab, setActiveTab] = React.useState<"materials" | "students">(
    "materials"
  );
  const [materials, setMaterials] = React.useState<CourseMaterial[]>([]);
  const [enrollments, setEnrollments] = React.useState<Enrollment[]>([]);
  const [detailLoading, setDetailLoading] = React.useState(false);

  // Add Material Form
  const [matTitle, setMatTitle] = React.useState("");
  const [matType, setMatType] = React.useState<MaterialType>("slide");
  const [matWeek, setMatWeek] = React.useState(1);
  const [matContent, setMatContent] = React.useState("");
  const [matUrl, setMatUrl] = React.useState("");
  const [matError, setMatError] = React.useState<string | null>(null);
  const [matSaving, setMatSaving] = React.useState(false);

  const loadCourses = React.useCallback(async () => {
    try {
      const data = await courseService.list(search.trim() || undefined);
      setCourses(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load courses");
    } finally {
      setLoading(false);
    }
  }, [search]);

  React.useEffect(() => {
    let active = true;
    void courseService
      .list(search.trim() || undefined)
      .then((data) => {
        if (!active) return;
        setCourses(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load courses");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search]);

  async function openCourseDetail(
    course: Course,
    initialTab: "materials" | "students" = "materials"
  ) {
    setSelectedCourse(course);
    setActiveTab(initialTab);
    setDetailLoading(true);
    setMatError(null);
    try {
      const [mats, studs] = await Promise.all([
        courseService.listMaterials(course.id),
        courseService.listEnrolledStudents(course.id),
      ]);
      setMaterials(mats);
      setEnrollments(studs);
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    const errMsg = validateCourseInput({
      code,
      name,
      credits,
      semester,
      capacity,
    });
    if (errMsg) {
      setFormError(errMsg);
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await courseService.create({
        code,
        name,
        credits,
        semester,
        description,
        capacity,
        schedules: [
          {
            day_of_week: dayOfWeek,
            start_time: startTime,
            end_time: endTime,
            room,
          },
        ],
      });
      setCode("");
      setName("");
      setDescription("");
      setCreateOpen(false);
      await loadCourses();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create course"
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteCourse(courseId: number) {
    await courseService.remove(courseId);
    if (selectedCourse?.id === courseId) {
      setSelectedCourse(null);
    }
    await loadCourses();
  }

  async function handleAddMaterial(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCourse) return;
    const errMsg = validateMaterialInput({
      title: matTitle,
      week_number: matWeek,
    });
    if (errMsg) {
      setMatError(errMsg);
      return;
    }
    setMatError(null);
    setMatSaving(true);
    try {
      await courseService.createMaterial(selectedCourse.id, {
        title: matTitle,
        material_type: matType,
        week_number: matWeek,
        content: matContent,
        resource_url: matUrl.trim() || null,
      });
      setMatTitle("");
      setMatContent("");
      setMatUrl("");
      const updated = await courseService.listMaterials(selectedCourse.id);
      setMaterials(updated);
      await loadCourses();
    } catch (err) {
      setMatError(
        err instanceof Error ? err.message : "Failed to add course material"
      );
    } finally {
      setMatSaving(false);
    }
  }

  async function handleDeleteMaterial(materialId: number) {
    if (!selectedCourse) return;
    await courseService.deleteMaterial(selectedCourse.id, materialId);
    const updated = await courseService.listMaterials(selectedCourse.id);
    setMaterials(updated);
    await loadCourses();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Courses & Materials"
        description="Create courses for student KRS enrollment and review or publish course materials."
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            New Course
          </Button>
        }
      />

      <div className="flex items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by course code or name..."
            className="pl-9"
          />
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading courses...</p>
      ) : courses.length === 0 ? (
        <EmptyState
          title="No courses found"
          description="Create your first course so students can enroll and submit course materials from their mobile app."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" />
              Create Course
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((course) => (
            <Card key={course.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="outline" className="mb-2 font-mono">
                      {course.code}
                    </Badge>
                    <CardTitle className="text-lg">{course.name}</CardTitle>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleDeleteCourse(course.id)}
                    aria-label={`Delete ${course.code}`}
                  >
                    <Trash2 className="size-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
                <CardDescription>
                  {course.description || "No description provided."}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge variant="secondary">{course.credits} SKS</Badge>
                  <Badge variant="secondary">
                    Semester {course.semester}
                  </Badge>
                  <Badge variant="info">
                    {course.enrolled_count}/{course.capacity} Students
                  </Badge>
                  <Badge variant="success">
                    {course.materials_count} Materials
                  </Badge>
                </div>

                {course.schedules.length > 0 ? (
                  <div className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                    {course.schedules.map((s) => (
                      <div key={s.id}>
                        {s.day_of_week} · {s.start_time}–{s.end_time} ({s.room})
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => openCourseDetail(course, "materials")}
                  >
                    <FileText className="size-3.5" />
                    Materials ({course.materials_count})
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openCourseDetail(course, "students")}
                  >
                    <Users className="size-3.5" />
                    Students ({course.enrolled_count})
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Course Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Course"
        description="Courses created here are immediately available for students to enroll in via mobile."
      >
        <form onSubmit={handleCreateCourse} className="space-y-4">
          {formError ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="course-code">Course Code</Label>
              <Input
                id="course-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="IF401"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="course-credits">Credits (SKS)</Label>
              <Input
                id="course-credits"
                type="number"
                min={1}
                max={8}
                value={credits}
                onChange={(e) => setCredits(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="course-name">Course Name</Label>
            <Input
              id="course-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Cloud & Distributed Systems"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="course-semester">Semester</Label>
              <Input
                id="course-semester"
                type="number"
                min={1}
                max={14}
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="course-capacity">Capacity</Label>
              <Input
                id="course-capacity"
                type="number"
                min={1}
                max={300}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="course-desc">Description</Label>
            <Textarea
              id="course-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Course syllabus overview..."
            />
          </div>

          <div className="rounded-lg border border-border p-3 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Initial Class Schedule
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="sched-day">Day</Label>
                <Select
                  id="sched-day"
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(e.target.value)}
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="sched-room">Room</Label>
                <Input
                  id="sched-room"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sched-start">Start Time</Label>
                <Input
                  id="sched-start"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  placeholder="08:00"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sched-end">End Time</Label>
                <Input
                  id="sched-end"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  placeholder="10:30"
                  required
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create Course"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Course Detail Modal (Materials + Students) */}
      <Modal
        open={Boolean(selectedCourse)}
        onClose={() => setSelectedCourse(null)}
        title={
          selectedCourse
            ? `${selectedCourse.code} — ${selectedCourse.name}`
            : ""
        }
        description="Review student-submitted or lecturer-published materials and enrolled students."
        className="max-w-2xl"
      >
        {selectedCourse ? (
          <div className="space-y-4">
            <div className="flex gap-2 border-b border-border pb-2">
              <Button
                size="sm"
                variant={activeTab === "materials" ? "default" : "ghost"}
                onClick={() => setActiveTab("materials")}
              >
                <BookOpen className="size-3.5" />
                Course Materials ({materials.length})
              </Button>
              <Button
                size="sm"
                variant={activeTab === "students" ? "default" : "ghost"}
                onClick={() => setActiveTab("students")}
              >
                <Users className="size-3.5" />
                Enrolled Students ({enrollments.length})
              </Button>
            </div>

            {detailLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : activeTab === "materials" ? (
              <div className="space-y-4">
                <form
                  onSubmit={handleAddMaterial}
                  className="space-y-3 rounded-lg border border-border bg-muted/20 p-3"
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Add Course Material
                  </p>
                  {matError ? (
                    <p className="text-xs text-destructive">{matError}</p>
                  ) : null}
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <Input
                        value={matTitle}
                        onChange={(e) => setMatTitle(e.target.value)}
                        placeholder="Material title (e.g., Week 2 Lecture Slides)"
                        required
                      />
                    </div>
                    <div className="flex gap-2">
                      <Select
                        value={matType}
                        onChange={(e) =>
                          setMatType(e.target.value as MaterialType)
                        }
                      >
                        {MATERIAL_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </Select>
                      <Input
                        type="number"
                        min={1}
                        max={20}
                        value={matWeek}
                        onChange={(e) => setMatWeek(Number(e.target.value))}
                        className="w-20"
                        title="Week number"
                      />
                    </div>
                  </div>
                  <Textarea
                    value={matContent}
                    onChange={(e) => setMatContent(e.target.value)}
                    placeholder="Notes, summary, or instructions..."
                    className="min-h-16"
                  />
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Input
                      value={matUrl}
                      onChange={(e) => setMatUrl(e.target.value)}
                      placeholder="Optional resource URL (https://...)"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={matSaving}
                      className="shrink-0"
                    >
                      <Plus className="size-3.5" />
                      {matSaving ? "Saving..." : "Add Material"}
                    </Button>
                  </div>
                </form>

                {materials.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    No materials yet for this course.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {materials.map((mat) => (
                      <div
                        key={mat.id}
                        className="flex items-start justify-between gap-3 rounded-lg border border-border p-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium">
                              {mat.title}
                            </span>
                            <Badge variant="outline" className="capitalize">
                              {mat.material_type}
                            </Badge>
                            <Badge variant="secondary">
                              Week {mat.week_number}
                            </Badge>
                            <Badge
                              variant={
                                mat.author_role === "student"
                                  ? "success"
                                  : "info"
                              }
                              className="capitalize"
                            >
                              {mat.author_role ?? "user"}:{" "}
                              {mat.author_name ?? "Unknown"}
                            </Badge>
                          </div>
                          {mat.content ? (
                            <p className="text-xs text-muted-foreground">
                              {mat.content}
                            </p>
                          ) : null}
                          {mat.resource_url ? (
                            <a
                              href={mat.resource_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                            >
                              <ExternalLink className="size-3" />
                              {mat.resource_url}
                            </a>
                          ) : null}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => handleDeleteMaterial(mat.id)}
                          aria-label="Delete material"
                        >
                          <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : enrollments.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No students have enrolled in this course yet.
              </p>
            ) : (
              <div className="space-y-2">
                {enrollments.map((enr) => (
                  <div
                    key={enr.id}
                    className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {enr.student_name ?? "Student"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        NIM: {enr.student_nim ?? "—"}
                      </p>
                    </div>
                    <Badge variant="success" className="capitalize">
                      {enr.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
