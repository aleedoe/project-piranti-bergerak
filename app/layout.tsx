import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campus Academic Portal | Lecturer Workspace",
  description:
    "Web portal for campus lecturers to manage courses, teaching schedules, enrollments, and course materials.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
