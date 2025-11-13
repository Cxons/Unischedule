import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Loader2,
  BookOpen,
  Building2,
  FolderOpen,
  MessageSquare,
} from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { api_base_url } from "@/lib/constants/constant";

interface University {
  Id: string;
  Name: string;
  Abbr: string;
  Email: string;
  Website: string;
  PhoneNumber: string;
  Address: string;
  CurrentSession: string;
  Logo: string;
}

interface Faculty {
  Id: string;
  UniversityId: string;
  Name: string;
  Code: string;
}

interface Department {
  Id: string;
  UniversityId: string;
  FacultyId: string;
  Name: string;
  Code: string;
  NumberOfLevels: string;
}

export default function LecturerConfirmationForm() {
  const navigate = useNavigate();
  const [selectedUniversity, setSelectedUniversity] = useState<string>("");
  const [selectedFaculty, setSelectedFaculty] = useState<string>("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");
  const [additionalMessage, setAdditionalMessage] = useState("");

  // --- Fetch Universities ---
  const { data: universities = [], isLoading: universitiesLoading } = useQuery({
    queryKey: ["universities"],
    queryFn: async () => {
      try {
        const res = await apiClient.get<{
          Message: string;
          Data: University[];
          StatusCode: number;
          StatusCodeMessage: string;
        }>(`${api_base_url}/api/v1/university/all`);
        return res.Data || [];
      } catch {
        toast.error("Failed to load universities");
        return [];
      }
    },
  });

  // --- Fetch Faculties ---
  const { data: faculties = [], isLoading: facultiesLoading } = useQuery({
    queryKey: ["faculties", selectedUniversity],
    queryFn: async () => {
      if (!selectedUniversity) return [];
      try {
        const res = await apiClient.get<{
          Message: string;
          Data: Faculty[];
          StatusCode: number;
          StatusCodeMessage: string;
        }>(
          `${api_base_url}/api/v1/university/faculties?uniId=${selectedUniversity}`
        );
        console.log("faculties", res);
        return res.Data || [];
      } catch {
        toast.error("Failed to load faculties");
        return [];
      }
    },
    enabled: !!selectedUniversity,
  });

  // --- Fetch Departments ---
  const { data: departments = [], isLoading: departmentsLoading } = useQuery({
    queryKey: ["departments", selectedFaculty],
    queryFn: async () => {
      if (!selectedFaculty) return [];
      try {
        const res = await apiClient.get<{
          Message: string;
          Data: Department[];
          StatusCode: number;
          StatusCodeMessage: string;
        }>(
          `${api_base_url}/api/v1/university/departments?uniId=${selectedUniversity}&facId=${selectedFaculty}`
        );
        return res.Data || [];
      } catch {
        toast.error("Failed to load departments");
        return [];
      }
    },
    enabled: !!selectedFaculty,
  });

  // --- Submit Mutation ---
  const confirmationMutation = useMutation({
    mutationFn: async (payload: {
      universityId: string;
      facultyId: string;
      departmentId: string;
      additionalMessage?: string;
    }) => {
      console.log("the payload", payload);
      return await apiClient.post(
        `${api_base_url}/api/v1/registration/lecturer/confirm`,
        payload
      );
    },
    onSuccess: () => {
      toast.success("Lecturer confirmation request submitted successfully!");
      setTimeout(() => navigate("/dashboard"), 2000);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      toast.error(error.message || "Failed to submit confirmation request");
    },
  });

  // --- Handle Submit ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedUniversity || !selectedFaculty || !selectedDepartment) {
      toast.error("Please fill in all required fields");
      return;
    }

    confirmationMutation.mutate({
      universityId: selectedUniversity,
      facultyId: selectedFaculty,
      departmentId: selectedDepartment,
      additionalMessage,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 flex flex-col items-center justify-center px-4 py-8">
      <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-100/30 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-100/30 rounded-full blur-3xl -z-10" />

      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Request Lecturer Confirmation
          </h1>
          <p className="text-muted-foreground text-sm">
            Select your university, faculty, and department
          </p>
        </div>

        {/* Form Card */}
        <Card className="border-0 shadow-lg bg-card/95 backdrop-blur-sm">
          <CardHeader className="border-b border-border">
            <CardTitle>Lecturer Information</CardTitle>
            <CardDescription>
              Provide your details for lecturer confirmation
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* University */}
              <div className="space-y-2">
                <label
                  htmlFor="university"
                  className="text-sm font-semibold text-foreground flex items-center gap-2"
                >
                  <Building2 className="w-4 h-4" />
                  University
                </label>
                <select
                  id="university"
                  value={selectedUniversity}
                  onChange={(e) => {
                    setSelectedUniversity(e.target.value);
                    setSelectedFaculty("");
                    setSelectedDepartment("");
                  }}
                  disabled={
                    universitiesLoading || confirmationMutation.isPending
                  }
                  className="w-full px-4 py-2.5 border-2 border-border rounded-lg bg-background text-foreground focus:border-primary outline-none transition-colors"
                >
                  <option value="">Select a university</option>
                  {universities.map((uni) => (
                    <option key={uni.Id} value={uni.Id}>
                      {uni.Name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Faculty */}
              <div className="space-y-2">
                <label
                  htmlFor="faculty"
                  className="text-sm font-semibold text-foreground flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  Faculty
                </label>
                <select
                  id="faculty"
                  value={selectedFaculty}
                  onChange={(e) => {
                    setSelectedFaculty(e.target.value);
                    setSelectedDepartment("");
                  }}
                  disabled={
                    !selectedUniversity ||
                    facultiesLoading ||
                    confirmationMutation.isPending
                  }
                  className="w-full px-4 py-2.5 border-2 border-border rounded-lg bg-background text-foreground focus:border-primary outline-none transition-colors"
                >
                  <option value="">Select a faculty</option>
                  {faculties.map((fac) => (
                    <option key={fac.Id} value={fac.Id}>
                      {fac.Name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Department */}
              <div className="space-y-2">
                <label
                  htmlFor="department"
                  className="text-sm font-semibold text-foreground flex items-center gap-2"
                >
                  <FolderOpen className="w-4 h-4" />
                  Department
                </label>
                <select
                  id="department"
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  disabled={
                    !selectedFaculty ||
                    departmentsLoading ||
                    confirmationMutation.isPending
                  }
                  className="w-full px-4 py-2.5 border-2 border-border rounded-lg bg-background text-foreground focus:border-primary outline-none transition-colors"
                >
                  <option value="">Select a department</option>
                  {departments.map((dept) => (
                    <option key={dept.Id} value={dept.Id}>
                      {dept.Name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Additional Message */}
              <div className="space-y-2">
                <label
                  htmlFor="message"
                  className="text-sm font-semibold text-foreground flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  Additional Message (Optional)
                </label>
                <textarea
                  id="message"
                  placeholder="Add any additional information..."
                  value={additionalMessage}
                  onChange={(e) => setAdditionalMessage(e.target.value)}
                  disabled={confirmationMutation.isPending}
                  rows={3}
                  className="w-full px-4 py-2 border-2 border-border rounded-lg bg-background text-foreground focus:border-primary outline-none transition-colors resize-none"
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={
                  confirmationMutation.isPending ||
                  universitiesLoading ||
                  !selectedDepartment
                }
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-lg flex items-center justify-center gap-2 mt-6"
              >
                {confirmationMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Request"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
