import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, Smartphone } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/20 p-6">
      <div className="w-full max-w-3xl space-y-8">
        <div className="space-y-3 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <GraduationCap className="size-7" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Campus Academic Portal
          </h1>
          <p className="mx-auto max-w-xl text-base text-muted-foreground">
            Unified academic system connecting the Lecturer Web Portal with the
            Student Mobile App over a modular SQLite-backed REST API.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="size-4 text-primary" />
                Lecturer Web Portal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                Create courses, configure weekly schedules, review student
                enrollments, and manage course materials.
              </p>
              <Link
                href="/login"
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Sign In as Lecturer
                <ArrowRight className="size-4" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Smartphone className="size-4 text-primary" />
                Student Mobile App
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                Students use the Flutter mobile app to enroll in courses (KRS),
                view schedules, and input course materials.
              </p>
              <Link
                href="/dashboard"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted"
              >
                Open Lecturer Dashboard
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
