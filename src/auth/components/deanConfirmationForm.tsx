import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom"; // ✅ changed
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Building2, Mail, MessageSquare } from "lucide-react";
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

export function DeanConfirmationForm() {
  const navigate = useNavigate(); // ✅ changed
  const [selectedUniversity, setSelectedUniversity] = useState<string>("");
  const [potentialFaculty, setPotentialFaculty] = useState("");
  const [additionalMessage, setAdditionalMessage] = useState("");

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

  const confirmationMutation = useMutation({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mutationFn: async (payload: any) => {
      console.log("the payload", payload);
      const res = await apiClient.post(
        `${api_base_url}/api/v1/registration/dean/confirm`,
        payload
      );
      localStorage.setItem("universityId", payload.universityId);
      return res;
    },
    onSuccess: () => {
      toast.success("Dean confirmation request submitted successfully!");
      setTimeout(() => {
        navigate("/dean"); // ✅ changed
      }, 2000);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      toast.error(error.message || "Failed to submit confirmation request");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedUniversity || !potentialFaculty) {
      toast.error("Please fill in all required fields");
      return;
    }

    confirmationMutation.mutate({
      universityId: selectedUniversity,
      potentialFaculty,
      additionalMessage,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex flex-col items-center justify-center px-4 py-8">
      {/* Background blur circles */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-100/30 rounded-full blur-3xl -z-10" />

      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Request Dean Confirmation
          </h1>
          <p className="text-muted-foreground text-sm">
            Select your university and specify your faculty
          </p>
        </div>

        {/* Form Card */}
        <Card className="border-0 shadow-lg bg-card/95 backdrop-blur-sm">
          <CardHeader className="border-b border-border">
            <CardTitle>Dean Information</CardTitle>
            <CardDescription>
              Provide your details for dean confirmation
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* University Selection */}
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
                  onChange={(e) => setSelectedUniversity(e.target.value)}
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

              {/* Faculty Input */}
              <div className="space-y-2">
                <label
                  htmlFor="faculty"
                  className="text-sm font-semibold text-foreground flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  Faculty Name
                </label>
                <Input
                  id="faculty"
                  placeholder="e.g., Faculty of Engineering"
                  value={potentialFaculty}
                  onChange={(e) => setPotentialFaculty(e.target.value)}
                  disabled={confirmationMutation.isPending}
                  className="border-2 border-border focus:border-primary"
                />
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
                disabled={confirmationMutation.isPending || universitiesLoading}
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
