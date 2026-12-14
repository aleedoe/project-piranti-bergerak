"use client";

import * as React from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  FileText,
  Megaphone,
  Plus,
  Users,
} from "lucide-react";
import { dashboardService } from "@/features/dashboard/services/dashboard-service";
import type {
  Announcement,
  Course,
  CourseMaterial,
  ScheduleItem,
} from "@/types";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/dialog";

export function DashboardOverview() {
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [schedules, setSchedules] = React.useState<ScheduleItem[]>([]);
  const [materials, setMaterials] = React.useState<CourseMaterial[]>([]);
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [announceOpen, setAnnounceOpen] = React.useState(false);
  const [announceTitle, setAnnounceTitle] = React.useState("");
  const [announceContent, setAnnounceContent] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const data = await dashboardService.getOverview();
      setCourses(data.courses);
      setSchedules(data.schedules);
      setMaterials(data.materials);
      setAnnouncements(data.announcements);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void dashboardService
      .getOverview()
      .then((data) => {
        setCourses(data.courses);
        setSchedules(data.schedules);
        setMaterials(data.materials);
        setAnnouncements(data.announcements);
        setError(null);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard data"
        );
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleCreateAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    if (!announceTitle.trim() || !announceContent.trim()) return;
    setSaving(true);
    try {
      await dashboardService.createAnnouncement({
        title: announceTitle,
        content: announceContent,
      });
      setAnnounceTitle("");
      setAnnounceContent("");
      setAnnounceOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  const totalEnrollments = courses.reduce((sum, c) => sum + c.enrolled_count, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lecturer Dashboard"
        description="Overview of active courses, schedules, student enrollments, and submitted materials."
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setAnnounceOpen(true)}>
              <Megaphone className="size-4" />
              Post Announcement
            </Button>
            <Link
              href="/courses"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-4" />
              Manage Courses
            </Link>
          </div>
        }
      />

      {error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Courses
            </CardTitle>
            <BookOpen className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : courses.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Active courses offered
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Student Enrollments
            </CardTitle>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : totalEnrollments}
            </div>
            <p className="text-xs text-muted-foreground">
              Enrolled via mobile KRS
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Course Materials
            </CardTitle>
            <FileText className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : materials.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Lecturer & student inputs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Weekly Sessions
            </CardTitle>
            <Calendar className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : schedules.length}
            </div>
            <p className="text-xs text-muted-foreground">Scheduled classes</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Course Materials */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Course Materials</CardTitle>
            <CardDescription>
              Materials contributed by lecturers and students.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {materials.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No materials submitted yet.
              </p>
            ) : (
              materials.slice(0, 5).map((mat) => (
                <div
                  key={mat.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-border p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium">
                        {mat.title}
                      </p>
                      <Badge
                        variant={
                          mat.author_role === "student" ? "success" : "info"
                        }
                        className="capitalize"
                      >
                        {mat.author_role ?? "user"}
                      </Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {mat.content || "No description"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      By {mat.author_name ?? "Unknown"} · Week {mat.week_number}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0 capitalize">
                    {mat.material_type}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Announcements */}
        <Card>
          <CardHeader>
            <CardTitle>Campus Announcements</CardTitle>
            <CardDescription>
              Broadcast updates to students on the mobile app.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {announcements.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No announcements posted yet.
              </p>
            ) : (
              announcements.slice(0, 5).map((ann) => (
                <div
                  key={ann.id}
                  className="rounded-lg border border-border p-3"
                >
                  <p className="text-sm font-medium">{ann.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {ann.content}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Posted by {ann.author_name ?? "Lecturer"}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Modal
        open={announceOpen}
        onClose={() => setAnnounceOpen(false)}
        title="Post Campus Announcement"
        description="Students will see this notice immediately in their mobile dashboard."
      >
        <form onSubmit={handleCreateAnnouncement} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ann-title">Title</Label>
            <Input
              id="ann-title"
              value={announceTitle}
              onChange={(e) => setAnnounceTitle(e.target.value)}
              placeholder="e.g., Week 2 Material Submission Reminder"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ann-content">Message</Label>
            <Textarea
              id="ann-content"
              value={announceContent}
              onChange={(e) => setAnnounceContent(e.target.value)}
              placeholder="Write announcement details..."
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAnnounceOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Posting..." : "Post Announcement"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
