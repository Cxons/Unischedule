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
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function DeanSidebar() {
  const { pathname } = useLocation();

  const menuItems = [
    {
      icon: Plus,
      label: "Create Faculty",
      href: "/dean/create/faculty",
      description: "Setup new faculty",
    },
    {
      icon: MapPin,
      label: "Create Venue",
      href: "/dean/create/venue",
      description: "Setup new venue",
    },
    {
      icon: CheckCircle,
      label: "Approve HODs",
      href: "/dean/waitinglist/hod",
      description: "Review HOD requests",
    },
    {
      icon: Users,
      label: "View Faculty",
      href: "/dean/view-faculty",
      description: "Browse faculty details",
    },
    {
      icon: User,
      label: "View Deans",
      href: "/dean/view-deans",
      description: "Browse dean profiles",
    },
    {
      icon: FolderOpen,
      label: "View Departments",
      href: "/dean/view-departments",
      description: "Browse all departments",
    },
    {
      icon: Calendar,
      label: "View Timetables",
      href: "/dean/view-timetables",
      description: "Browse all timetables",
    },
    {
      icon: User,
      label: "Profile",
      href: "/dean/profile",
      description: "Manage profile",
    },
    {
      icon: Settings,
      label: "Settings",
      href: "/dean/settings",
      description: "App settings",
    },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-gradient-to-b from-emerald-900 via-emerald-900 to-emerald-950 border-r border-emerald-800 shadow-xl flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-emerald-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg">UniTimetable</h1>
            <p className="text-xs text-emerald-400">Dean Portal</p>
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
                    ? "bg-gradient-to-r from-emerald-600 to-emerald-500 shadow-lg shadow-emerald-500/50"
                    : "text-emerald-200 hover:bg-emerald-800/50"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "w-5 h-5",
                      isActive
                        ? "text-white"
                        : "text-emerald-400 group-hover:text-emerald-300"
                    )}
                  />
                  <div className="flex-1">
                    <p
                      className={cn(
                        "font-medium text-sm",
                        isActive ? "text-white" : "text-emerald-200"
                      )}
                    >
                      {item.label}
                    </p>
                    <p className="text-xs text-emerald-600 mt-0.5">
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
      <div className="p-4 border-t border-emerald-800">
        <Button
          variant="outline"
          className="w-full text-emerald-200 hover:bg-emerald-800 border-emerald-700 bg-transparent"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
