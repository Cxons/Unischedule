import { StudentSidebar } from "@/registration/components/student/sidebar";
import { Outlet } from "react-router-dom";

export default function StudentLayout() {
  return (
    <div className="flex h-screen bg-slate-50">
      <StudentSidebar />
      <main className="flex-1 ml-72 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
