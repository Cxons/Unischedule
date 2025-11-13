import { Outlet } from "react-router-dom";
import { DeanSidebar } from "../../components/dean/sidebar";

export default function DeanLayout() {
  return (
    <div className="flex h-screen bg-slate-50">
      <DeanSidebar />
      <main className="flex-1 ml-72 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
