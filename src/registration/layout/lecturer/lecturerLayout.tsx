import { LecturerSidebar } from "@/registration/components/lecturer/sidebar";
import { Outlet } from "react-router-dom";

export default function LecturerLayout() {
  return (
    <div className="flex h-screen bg-slate-50">
      <LecturerSidebar />
      <main className="flex-1 ml-72 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
