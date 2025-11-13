import { Card } from "@/components/ui/card";
import { CreateFacultyForm } from "@/registration/components/dean/createFacultyForm";
import { BookOpen } from "lucide-react";

export default function CreateFacultyPage() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">
          Create Faculty
        </h1>
        <p className="text-slate-600">Create and manage faculty information</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CreateFacultyForm />
        <Card className="p-8 hover:shadow-xl transition-shadow cursor-pointer border-2 hover:border-emerald-400">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-lg bg-teal-100 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-teal-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Manage Faculty
              </h3>
              <p className="text-sm text-slate-600">Edit existing faculty</p>
            </div>
          </div>
          <p className="text-sm text-slate-500">
            Update faculty details, departments, and organizational structure.
          </p>
        </Card>
      </div>
    </div>
  );
}
