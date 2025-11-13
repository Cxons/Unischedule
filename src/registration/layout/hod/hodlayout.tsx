import { HodSidebar } from "@/registration/components/hod/sidebar";
import { Outlet } from "react-router-dom";

export default function HodLayout() {
  return (
    <div className="flex h-screen bg-slate-50">
      <HodSidebar />
      <main className="flex-1 ml-72 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
