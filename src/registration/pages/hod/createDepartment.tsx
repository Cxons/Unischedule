import { CreateDepartmentForm } from "@/registration/components/hod/createDepartment";

// eslint-disable-next-line react-refresh/only-export-components
export const metadata = {
  title: "Create Department | HOD Portal",
  description: "Create a new department with academic structure and term dates",
};

export default function CreateDepartmentPage() {
  return <CreateDepartmentForm />;
}
