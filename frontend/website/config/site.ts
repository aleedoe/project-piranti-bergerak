export const siteConfig = {
  name: "Campus Academic Portal",
  subtitle: "Lecturer Management System",
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1",
  navItems: [
    { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
    { label: "Courses & Materials", href: "/courses", icon: "BookOpen" },
    { label: "Schedules", href: "/schedules", icon: "Calendar" },
    { label: "Attendance", href: "/attendance", icon: "ClipboardCheck" },
    { label: "Grades", href: "/grades", icon: "GraduationCap" },
    { label: "Profile", href: "/profile", icon: "UserCircle" },
  ] as const,
};
