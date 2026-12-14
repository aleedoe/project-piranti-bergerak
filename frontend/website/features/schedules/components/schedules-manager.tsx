"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { scheduleService } from "@/features/schedules/services/schedule-service";
import type { Course, ScheduleItem } from "@/types";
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

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function SchedulesManager() {
  const [schedules, setSchedules] = React.useState<ScheduleItem[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);

  const [courseId, setCourseId] = React.useState<number>(0);
  const [dayOfWeek, setDayOfWeek] = React.useState("Monday");
  const [startTime, setStartTime] = React.useState("08:00");
  const [endTime, setEndTime] = React.useState("10:00");
  const [room, setRoom] = React.useState("Room B-101");
  const [saving, setSaving] = React.useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const [scheds, crs] = await Promise.all([
        scheduleService.listSchedules(),
        scheduleService.listCourses(),
      ]);
      setSchedules(scheds);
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
      scheduleService.listSchedules(),
      scheduleService.listCourses(),
    ])
      .then(([scheds, crs]) => {
        if (!active) return;
        setSchedules(scheds);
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
    if (!courseId) return;
    setSaving(true);
    try {
      await scheduleService.createSchedule({
        course_id: courseId,
        day_of_week: dayOfWeek,
        start_time: startTime,
        end_time: endTime,
        room,
      });
      setModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    await scheduleService.deleteSchedule(id);
    await loadData();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teaching Schedules"
        description="Manage weekly class sessions and room assignments."
        action={
          <Button
            onClick={() => setModalOpen(true)}
            disabled={courses.length === 0}
          >
            <Plus className="size-4" />
            Add Schedule
          </Button>
        }
      />

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading schedules...</p>
      ) : schedules.length === 0 ? (
        <EmptyState
          title="No schedules configured"
          description="Add a teaching schedule for one of your courses."
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead>Day</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead className="w-16 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedules.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono">
                          {s.course_code ?? "—"}
                        </Badge>
                        <span className="font-medium">
                          {s.course_name ?? "Course"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{s.day_of_week}</TableCell>
                    <TableCell>
                      {s.start_time} – {s.end_time}
                    </TableCell>
                    <TableCell>{s.room}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleDelete(s.id)}
                        aria-label="Delete schedule"
                      >
                        <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Class Schedule"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="sched-course">Course</Label>
            <Select
              id="sched-course"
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
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="s-day">Day</Label>
              <Select
                id="s-day"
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
            <div className="space-y-1.5">
              <Label htmlFor="s-room">Room</Label>
              <Input
                id="s-room"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-start">Start Time</Label>
              <Input
                id="s-start"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-end">End Time</Label>
              <Input
                id="s-end"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Schedule"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
