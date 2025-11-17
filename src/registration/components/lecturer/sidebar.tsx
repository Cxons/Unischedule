import { Link, useLocation } from "react-router-dom";
import {
  //   Clock,
  Calendar,
  User,
  Settings,
  LogOut,
  BookOpen,
  Users,
  GraduationCap,
  Clock3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function LecturerSidebar() {
  const location = useLocation();

  const menuItems = [
    {
      icon: Clock3,
      label: "Set Unavailability",
      href: "/lecturer/unavailability",
      description: "Manage your schedule",
    },
    {
      icon: Calendar,
      label: "My Timetable",
      href: "/lecturer/timetable",
      description: "View your teaching schedule",
    },
    {
      icon: Users,
      label: "My Students",
      href: "/lecturer/students",
      description: "View students in your courses",
    },
    {
      icon: GraduationCap,
      label: "My Courses",
      href: "/lecturer/courses",
      description: "Courses you teach",
    },
    {
      icon: Calendar,
      label: "View Timetables",
      href: "/lecturer/view-timetables",
      description: "Browse all timetables",
    },
    {
      icon: User,
      label: "Profile",
      href: "/lecturer/profile",
      description: "Manage your profile",
    },
    {
      icon: Settings,
      label: "Settings",
      href: "/lecturer/settings",
      description: "App settings",
    },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-gradient-to-b from-indigo-900 via-indigo-900 to-indigo-950 border-r border-indigo-800 shadow-xl flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-indigo-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-600 flex items-center justify-center shadow-lg">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg">UniTimetable</h1>
            <p className="text-xs text-indigo-400">Lecturer Portal</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;

          return (
            <Link key={item.href} to={item.href}>
              <div
                className={cn(
                  "px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer group",
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-sky-500 shadow-lg shadow-indigo-500/50"
                    : "text-indigo-200 hover:bg-indigo-800/50"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "w-5 h-5",
                      isActive
                        ? "text-white"
                        : "text-indigo-400 group-hover:text-indigo-300"
                    )}
                  />
                  <div className="flex-1">
                    <p
                      className={cn(
                        "font-medium text-sm",
                        isActive ? "text-white" : "text-indigo-200"
                      )}
                    >
                      {item.label}
                    </p>
                    <p className="text-xs text-indigo-600 mt-0.5">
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
      <div className="p-4 border-t border-indigo-800">
        <Button
          variant="outline"
          className="w-full text-indigo-200 hover:bg-indigo-800 border-indigo-700 bg-transparent"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
