import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { apiClient } from "@/lib/api/client";
import { Loader2, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { api_base_url } from "@/lib/constants/constant";

interface DeanWaitingItem {
  waitID: string;
  lecturerID: string;
  potentialFaculty: string;
  additionalMessage?: { String: string; Valid: boolean };
  universityID: string;
  approved?: { Bool: boolean; Valid: boolean };
}

export function PendingDeansList() {
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const {
    data: deans = [],
    isLoading,
    error,
  } = useQuery<DeanWaitingItem[]>({
    queryKey: ["pending-deans"],
    queryFn: async () => {
      try {
        const response = await apiClient.get<{
          Message: string;
          Data: DeanWaitingItem[];
          StatusCode: number;
          StatusCodeMessage: string;
        }>(`${api_base_url}/api/v1/registration/admin/pendingdeans`);
        // const result = response.Data;

        // ✅ Normalize PascalCase → camelCase
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const normalized = (response?.Data || []).map((item: any) => ({
          waitID: item.WaitID,
          lecturerID: item.LecturerID,
          potentialFaculty: item.PotentialFaculty,
          additionalMessage: item.AdditionalMessage,
          universityID: item.UniversityID,
          approved: item.Approved,
        }));

        console.log("Normalized data:", normalized);
        return normalized;
      } catch (err) {
        toast.error("Failed to fetch pending deans");
        throw err;
      }
    },
  });

  const handleDeanClick = (waitID: string) => {
    navigate(`/admin/waitinglist/dean/${waitID}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-foreground text-lg">
            Loading pending dean requests...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <p className="text-foreground text-lg">
            Failed to load pending deans
          </p>
        </div>
      </div>
    );
  }

  if (deans.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <p className="text-foreground text-lg">No pending dean requests</p>
          <p className="text-muted-foreground mt-2">
            All dean confirmations have been processed
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold text-foreground">
              Pending Dean Confirmations
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Review and approve faculty dean requests. Click on any request to
            view details and take action.
          </p>
          <div className="mt-4 inline-block bg-primary/10 px-4 py-2 rounded-full">
            <p className="text-primary font-semibold">
              {deans.length} pending request{deans.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {deans.map((dean) => (
            <button
              key={dean.waitID}
              onClick={() => handleDeanClick(dean.waitID)}
              onMouseEnter={() => setHoveredId(dean.waitID)}
              onMouseLeave={() => setHoveredId(null)}
              className="group relative h-64 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute inset-0 bg-white border border-slate-200 group-hover:border-blue-300 transition-colors duration-300" />
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary/20 to-transparent rounded-bl-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="relative h-full p-6 flex flex-col justify-between z-10">
                <div>
                  <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2 opacity-70 group-hover:opacity-100">
                    Faculty Request
                  </p>
                  <h3 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300 text-left line-clamp-2">
                    {dean.potentialFaculty}
                  </h3>
                </div>

                <div className="space-y-3">
                  {dean.additionalMessage?.Valid &&
                    dean.additionalMessage.String && (
                      <p className="text-sm text-muted-foreground line-clamp-2 group-hover:text-foreground transition-colors duration-300">
                        {dean.additionalMessage.String}
                      </p>
                    )}

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground bg-slate-100 group-hover:bg-blue-100 px-3 py-1 rounded-full transition-colors duration-300">
                      {dean.universityID.slice(0, 8)}...
                    </span>
                    <div className="w-8 h-8 rounded-full bg-primary/20 group-hover:bg-primary/40 flex items-center justify-center transition-colors duration-300">
                      <svg
                        className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-cyan-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
