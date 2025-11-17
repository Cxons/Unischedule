import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, useParams } from "react-router-dom";
import { apiClient } from "@/lib/api/client";
import { toast } from "sonner";
import {
  ArrowLeft,
  User,
  MessageSquare,
  CheckCircle2,
  Clock,
  GraduationCap,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api_base_url } from "@/lib/constants/constant";

interface LecturerConfirmationDetail {
  LecturerID: string;
  LecturerFirstName: string;
  LecturerLastName: string;
  LecturerProfilePic: {
    String: string;
    Valid: false;
  };
  AdditionalMessage: {
    String: string;
    Valid: false;
  };
  Approved: {
    Bool: false;
    Valid: true;
  };
}

export function LecturerConfirmationDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { waitId } = useParams<{ waitId: string }>();
  const lecturerId = searchParams.get("lecturerId");

  const [detail, setDetail] = useState<LecturerConfirmationDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!waitId || !lecturerId) {
      toast.error("Invalid request");
      navigate("/hod/waitinglist/lecturer");
      return;
    }

    console.log("wait id and lecturerid", waitId, lecturerId);

    const fetchDetail = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get<{
          Message: string;
          Data: LecturerConfirmationDetail;
          StatusCode: number;
          StatusCodeMessage: string;
        }>(
          `${api_base_url}/api/v1/registration/hod/pendinglecturer?waitId=${waitId}`
        );
        setDetail(response.Data);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load details"
        );
        navigate("/hod/waitinglist/lecturer");
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [waitId, lecturerId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600">No details found</p>
          <Button
            onClick={() => navigate("/hod/waitinglist/lecturer")}
            className="mt-4"
          >
            Back to Approvals
          </Button>
        </div>
      </div>
    );
  }

  const handleApprove = async () => {
    if (!waitId) return;
    try {
      setLoading(true);
      const response = await apiClient.post(
        `${api_base_url}/api/v1/registration/hod/approvelecturer?wait_Id=${waitId}&lecturer_id=${detail?.LecturerID}`,
        { approved: true } // if your API expects a body
      );

      toast.success("Lecturer approved successfully");
      // Optionally, refresh detail or navigate back
      navigate("/hod/waitinglist/lecturer");
      return response;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to approve");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50 to-orange-50 p-8">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <button
          onClick={() => navigate("/hod/waitinglist/lecturer")}
          className="p-2 hover:bg-white rounded-lg transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Lecturer Confirmation Request
          </h1>
          <p className="text-gray-600 mt-1">
            Review lecturer request to join your department
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left - Lecturer Profile */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm p-8 sticky top-8">
            {/* Profile Picture */}
            <div className="mb-6">
              <div className="w-full aspect-square bg-gradient-to-br from-amber-400 to-orange-600 rounded-xl flex items-center justify-center overflow-hidden">
                {detail.LecturerProfilePic ? (
                  <img
                    src={detail.LecturerProfilePic.String || "/placeholder.svg"}
                    alt={`${detail.LecturerFirstName} ${detail.LecturerLastName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-16 h-16 text-white" />
                )}
              </div>
            </div>

            {/* Lecturer Name */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {detail.LecturerFirstName} {detail.LecturerLastName}
              </h2>
              <p className="text-sm text-gray-600 mt-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                Lecturer ID: {lecturerId?.slice(0, 8)}...
              </p>
            </div>

            {/* Status Badge */}
            <div className="mb-6">
              {detail.Approved === null && (
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-lg">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">Pending Review</span>
                </div>
              )}
              {detail.Approved.Bool && (
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-sm font-medium">Approved</span>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="space-y-3">
              <Button
                onClick={handleApprove}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white"
              >
                Approve Request
              </Button>
              <Button variant="outline" className="w-full bg-transparent">
                Dismiss Request
              </Button>
            </div>
          </div>
        </div>

        {/* Right - Request Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lecturer Role Section */}
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-amber-50 rounded-lg">
                <GraduationCap className="w-6 h-6 text-amber-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  Position
                </h3>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  Department Lecturer
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  This person is requesting to join your department as a
                  lecturer
                </p>
              </div>
            </div>
          </div>

          {/* Department Information */}
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-orange-50 rounded-lg">
                <Building2 className="w-6 h-6 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  Request Type
                </h3>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  Lecturer Confirmation
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Requesting approval to teach courses in the department
                </p>
              </div>
            </div>
          </div>

          {/* Additional Message Section */}
          {detail.AdditionalMessage && (
            <div className="bg-white rounded-2xl shadow-sm p-8">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-indigo-50 rounded-lg">
                  <MessageSquare className="w-6 h-6 text-indigo-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Additional Message
                  </h3>
                  <p className="text-gray-700 mt-4 leading-relaxed">
                    {detail.AdditionalMessage.String}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Request Information */}
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Request Information
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <span className="text-gray-600">Lecturer ID</span>
                <code className="bg-gray-100 px-3 py-1 rounded text-sm text-gray-900">
                  {lecturerId}
                </code>
              </div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <span className="text-gray-600">Wait ID</span>
                <code className="bg-gray-100 px-3 py-1 rounded text-sm text-gray-900">
                  {waitId}
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Request Status</span>
                <span className="text-gray-900 font-medium">
                  {detail.Approved === null
                    ? "Pending"
                    : detail.Approved
                    ? "Approved"
                    : "Rejected"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
