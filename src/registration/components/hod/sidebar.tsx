import { Link, useLocation } from "react-router-dom";
import {
  Plus,
  CheckCircle,
  FolderOpen,
  Users,
  User,
  Settings,
  LogOut,
  BookOpen,
  Calendar,
  Grid3X3,
  MapPin,
  MapPinned,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function HodSidebar() {
  const { pathname } = useLocation();

  const menuItems = [
    {
      icon: Plus,
      label: "Create Department",
      href: "/hod/create/department",
      description: "Setup new department",
    },
    {
      icon: Grid3X3,
      label: "Create Course",
      href: "/hod/create/course",
      description: "Add new course",
    },
    {
      icon: MapPin,
      label: "Create Venue",
      href: "/hod/create/venue",
      description: "Setup new venue",
    },
    {
      icon: MapPinned,
      label: "Course Venues",
      href: "/hod/set/coursevenues",
      description: "Assign venues to courses",
    },
    {
      icon: GraduationCap,
      label: "Cohort Courses",
      href: "/hod/set/cohortcourses",
      description: "Assign courses to cohorts",
    },
    {
      icon: CheckCircle,
      label: "Approve Lecturers",
      href: "/hod/waitinglist/lecturer",
      description: "Review lecturer requests",
    },
    {
      icon: Grid3X3,
      label: "View Courses",
      href: "/hod/view-courses",
      description: "Browse all courses",
    },
    {
      icon: FolderOpen,
      label: "View Departments",
      href: "/hod/view-departments",
      description: "Browse department details",
    },
    {
      icon: Users,
      label: "View Lecturers",
      href: "/hod/view-lecturers",
      description: "Browse lecturer profiles",
    },
    {
      icon: Calendar,
      label: "View Timetables",
      href: "/hod/view-timetables",
      description: "Browse all timetables",
    },
    {
      icon: User,
      label: "Profile",
      href: "/hod/profile",
      description: "Manage profile",
    },
    {
      icon: Settings,
      label: "Settings",
      href: "/hod/settings",
      description: "App settings",
    },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-gradient-to-b from-amber-900 via-amber-900 to-amber-950 border-r border-amber-800 shadow-xl flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-amber-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg">UniTimetable</h1>
            <p className="text-xs text-amber-400">HOD Portal</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link key={item.href} to={item.href}>
              <div
                className={cn(
                  "px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer group",
                  isActive
                    ? "bg-gradient-to-r from-amber-600 to-amber-500 shadow-lg shadow-amber-500/50"
                    : "text-amber-200 hover:bg-amber-800/50"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "w-5 h-5",
                      isActive
                        ? "text-white"
                        : "text-amber-400 group-hover:text-amber-300"
                    )}
                  />
                  <div className="flex-1">
                    <p
                      className={cn(
                        "font-medium text-sm",
                        isActive ? "text-white" : "text-amber-200"
                      )}
                    >
                      {item.label}
                    </p>
                    <p className="text-xs text-amber-600 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-amber-800">
        <Button
          variant="outline"
          className="w-full text-amber-200 hover:bg-amber-800 border-amber-700 bg-transparent"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
