import { AdminSidebar } from "../../components/admin/sidebar";
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="flex h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-1 ml-72 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
