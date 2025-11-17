import { Link, useLocation } from "react-router-dom";
import {
  Calendar,
  User,
  Settings,
  LogOut,
  BookOpen,
  CalendarCheck,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function StudentSidebar() {
  const location = useLocation();

  const menuItems = [
    {
      icon: Calendar,
      label: "General Timetables",
      href: "/student/timetables",
      description: "Browse all timetables",
    },
    {
      icon: CalendarCheck,
      label: "My Timetable",
      href: "/student/my-timetable",
      description: "Your personalized schedule",
    },
    {
      icon: Plus,
      label: "Manage Courses",
      href: "/student/courses",
      description: "Select courses to offer",
    },
    {
      icon: User,
      label: "Profile",
      href: "/student/profile",
      description: "View your profile",
    },
    {
      icon: Settings,
      label: "Settings",
      href: "/student/settings",
      description: "App settings",
    },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-gradient-to-b from-rose-900 via-pink-900 to-rose-950 border-r border-rose-800 shadow-xl flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-rose-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg">UniTimetable</h1>
            <p className="text-xs text-rose-400">Student Portal</p>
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
                    ? "bg-gradient-to-r from-rose-600 to-pink-500 shadow-lg shadow-rose-500/50"
                    : "text-rose-200 hover:bg-rose-800/50"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "w-5 h-5",
                      isActive
                        ? "text-white"
                        : "text-rose-400 group-hover:text-rose-300"
                    )}
                  />
                  <div className="flex-1">
                    <p
                      className={cn(
                        "font-medium text-sm",
                        isActive ? "text-white" : "text-rose-200"
                      )}
                    >
                      {item.label}
                    </p>
                    <p className="text-xs text-rose-600 mt-0.5">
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
      <div className="p-4 border-t border-rose-800">
        <Button
          variant="outline"
          className="w-full text-rose-200 hover:bg-rose-800 border-rose-700 bg-transparent"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
