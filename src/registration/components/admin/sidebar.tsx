// src/components/admin/AdminSidebar.tsx
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  Calendar,
  CheckCircle,
  Plus,
  User,
  Settings,
  LogOut,
  BookOpen,
  Building2,
  Users,
  FolderOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AdminSidebar() {
  const location = useLocation();

  const menuItems = [
    {
      icon: Plus,
      label: "Create University",
      href: "/admin/create/university",
      description: "Setup new university",
    },
    {
      icon: CheckCircle,
      label: "Approve Deans",
      href: "/admin/waitinglist/dean",
      description: "Review dean requests",
    },
    {
      icon: Calendar,
      label: "Create Timetable",
      href: "/admin/create/timetable",
      description: "Generate university schedules",
    },
    {
      icon: Building2,
      label: "View University",
      href: "/admin/view-university",
      description: "View university details",
    },
    {
      icon: Users,
      label: "View Faculties",
      href: "/admin/view-faculties",
      description: "Browse all faculties",
    },
    {
      icon: FolderOpen,
      label: "View Departments",
      href: "/admin/view-departments",
      description: "Browse all departments",
    },
    {
      icon: LayoutGrid,
      label: "View Timetables",
      href: "/admin/view-timetables",
      description: "Browse all timetables",
    },
    {
      icon: User,
      label: "Profile",
      href: "/admin/profile",
      description: "Manage profile",
    },
    {
      icon: Settings,
      label: "Settings",
      href: "/admin/settings",
      description: "App settings",
    },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-r border-slate-800 shadow-xl flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg">UniTimetable</h1>
            <p className="text-xs text-slate-400">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;

          return (
            <NavLink
              key={item.href}
              to={item.href}
              className={cn(
                "block px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer group",
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-blue-500 shadow-lg shadow-blue-500/50"
                  : "text-slate-300 hover:bg-slate-800/50"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "w-5 h-5",
                    isActive
                      ? "text-white"
                      : "text-slate-400 group-hover:text-blue-400"
                  )}
                />
                <div className="flex-1">
                  <p
                    className={cn(
                      "font-medium text-sm",
                      isActive ? "text-white" : "text-slate-300"
                    )}
                  >
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800">
        <Button
          variant="outline"
          className="w-full text-slate-300 hover:bg-slate-800 border-slate-700 bg-transparent"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
