import type React from "react";
import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  MapPin,
  Building2,
  Users,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  ImageIcon,
  Map,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  Calendar,
  Clock,
  AlertCircle,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { apiClient } from "@/lib/api/client";
import { supabase } from "@/lib/supabase/client";
import { api_base_url } from "@/lib/constants/constant";

interface VenueFormData {
  venueName: string;
  venueLongitude: number | null;
  venueLatitude: number | null;
  location: string;
  venueImage: string;
  capacity: number;
  universityId: string;
  venueType: "faculty" | "department" | "";
  typeId: string;
  unavailabilityDay: string;
  unavailabilityReason: string;
  unavailabilityStartTime: string;
  unavailabilityEndTime: string;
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

interface CreateVenueFormProps {
  userRole: "dean" | "hod";
}

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export function CreateVenueForm({ userRole }: CreateVenueFormProps) {
  const [step, setStep] = useState(1);
  const [venueImagePreview, setVenueImagePreview] = useState<string | null>(
    null
  );
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [formData, setFormData] = useState<VenueFormData>({
    venueName: "",
    venueLongitude: null,
    venueLatitude: null,
    location: "",
    venueImage: "",
    capacity: 50,
    universityId: "",
    venueType: "",
    typeId: "",
    unavailabilityDay: "",
    unavailabilityReason: "",
    unavailabilityStartTime: "08:00",
    unavailabilityEndTime: "17:00",
  });

  // Load universityId from localStorage
  useEffect(() => {
    const storedUniversityId = localStorage.getItem("universityId");
    if (storedUniversityId) {
      setFormData((prev) => ({ ...prev, universityId: storedUniversityId }));
    } else {
      toast.error(
        "University ID not found. Please ensure you're properly logged in."
      );
    }
  }, []);

  // Fetch faculties or departments based on venue type
  const { data: typeOptions = [], isLoading: loadingOptions } = useQuery({
    queryKey: ["venue-type-options", formData.venueType],
    queryFn: async () => {
      if (formData.venueType === "faculty") {
        const res = await apiClient.get<{
          Message: string;
          Data: Faculty[];
          StatusCode: number;
          StatusCodeMessage: string;
        }>(
          `${api_base_url}/api/v1/university/faculties?uniId=${formData.universityId}`
        );
        return res.Data || [];
      } else if (formData.venueType === "department") {
        const facId = localStorage.getItem("facultyId");
        const res = await apiClient.get<{
          Message: string;
          Data: Department[];
          StatusCode: number;
          StatusCodeMessage: string;
        }>(
          `${api_base_url}/api/v1/university/departments?uniId=${formData.universityId}&facId=${facId}`
        );
        return res.Data || [];
      }
      return [];
    },
    enabled: !!formData.venueType && !!formData.universityId,
  });

  // Image upload handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      toast.error("File size must be less than 4MB");
      return;
    }

    setIsUploadingImage(true);

    try {
      const timestamp = Date.now();
      const filename = `venue-images/${timestamp}-${file.name}`;

      const signedUrlResponse = await fetch(
        `${api_base_url}/api/v1/supabase/signedUrl?file_name=${encodeURIComponent(
          filename
        )}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!signedUrlResponse.ok) {
        toast.error("Failed to get signed URL");
        return;
      }

      const signedUrlData = await signedUrlResponse.json();
      const signedUrl = signedUrlData.Data;

      const uploadResponse = await fetch(signedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadResponse.ok) {
        toast.error("Failed to upload image to Supabase");
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("university-assets")
        .getPublicUrl(filename);
      const publicUrl = publicUrlData?.publicUrl;

      if (publicUrl) {
        setVenueImagePreview(publicUrl);
        setFormData((prev) => ({ ...prev, venueImage: publicUrl }));
        toast.success("Image uploaded successfully!");
      }
    } catch (err) {
      console.error("[v0] Upload exception:", err);
      toast.error("An error occurred during upload");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const createVenueMutation = useMutation({
    mutationFn: async (data: VenueFormData) => {
      // Convert time strings to ISO format
      const startDate = new Date(
        `1970-01-01T${data.unavailabilityStartTime}:00`
      );
      const endDate = new Date(`1970-01-01T${data.unavailabilityEndTime}:00`);

      const payload = {
        venueName: data.venueName,
        venueLongitude: data.venueLongitude || 0,
        venueLatitude: data.venueLatitude || 0,
        location: data.location,
        venueImage: data.venueImage,
        capacity: data.capacity,
        universityId: data.universityId,
        venueType: data.venueType,
        typeId: data.typeId,
        unavailabilityDay: data.unavailabilityDay,
        unavailabilityReason: data.unavailabilityReason,
        unavailabilityStartTime: startDate.toISOString(),
        unavailabilityEndTime: endDate.toISOString(),
      };

      return apiClient.post(`${api_base_url}/api/v1/university/venue`, payload);
    },
    onSuccess: () => {
      toast.success("Venue created successfully!");
      // Reset form
      setFormData((prev) => ({
        venueName: "",
        venueLongitude: null,
        venueLatitude: null,
        location: "",
        venueImage: "",
        capacity: 50,
        universityId: prev.universityId,
        venueType: "",
        typeId: "",
        unavailabilityDay: "",
        unavailabilityReason: "",
        unavailabilityStartTime: "08:00",
        unavailabilityEndTime: "17:00",
      }));
      setVenueImagePreview(null);
      setStep(1);
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    },
  });

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    if (["capacity", "venueLongitude", "venueLatitude"].includes(name)) {
      setFormData((prev) => ({
        ...prev,
        [name]: value ? Number(value) : null,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const isStep1Valid = () => {
    return (
      formData.venueName &&
      formData.capacity > 0 &&
      formData.venueType &&
      formData.typeId
    );
  };

  const isStep2Valid = () => {
    return (
      formData.unavailabilityDay &&
      formData.unavailabilityStartTime &&
      formData.unavailabilityEndTime
    );
  };

  const handleNext = () => {
    if (step === 1 && isStep1Valid()) {
      setStep(2);
    } else {
      toast.error("Please fill all required fields");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isStep1Valid() && isStep2Valid()) {
      createVenueMutation.mutate(formData);
    } else {
      toast.error("Please fill all required fields");
    }
  };

  const accentColor = userRole === "dean" ? "emerald" : "amber";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div
              className={`w-14 h-14 rounded-xl bg-gradient-to-br from-${accentColor}-600 to-${
                accentColor === "emerald" ? "green" : "orange"
              }-500 flex items-center justify-center shadow-xl`}
            >
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1
                className={`text-4xl font-bold bg-gradient-to-r from-${accentColor}-900 to-${
                  accentColor === "emerald" ? "green" : "orange"
                }-600 bg-clip-text text-transparent`}
              >
                Create Venue
              </h1>
              <p className="text-slate-600">
                Setup a new venue for your{" "}
                {userRole === "dean" ? "faculty" : "department"}
              </p>
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                    step >= s
                      ? `bg-gradient-to-br from-${accentColor}-600 to-${
                          accentColor === "emerald" ? "green" : "orange"
                        }-500 text-white shadow-lg`
                      : "bg-slate-200 text-slate-400"
                  }`}
                >
                  {s}
                </div>
                {s < 2 && (
                  <div
                    className={`w-32 h-1 ${
                      step > s ? `bg-${accentColor}-500` : "bg-slate-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-40 mt-3">
            <span
              className={`text-xs font-medium ${
                step >= 1 ? `text-${accentColor}-600` : "text-slate-400"
              }`}
            >
              Venue Details
            </span>
            <span
              className={`text-xs font-medium ${
                step >= 2 ? `text-${accentColor}-600` : "text-slate-400"
              }`}
            >
              Unavailability
            </span>
          </div>
        </div>

        {/* Main Card */}
        <Card className="border-0 shadow-2xl overflow-hidden">
          <form onSubmit={handleSubmit} className="p-10">
            {/* Step 1: Venue Details */}
            {step === 1 && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Venue Information
                  </h2>
                  <p className="text-slate-600">
                    Define the core details and location of the venue
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Venue Name */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Venue Name
                    </label>
                    <div className="relative">
                      <Building2
                        className={`absolute left-4 top-3.5 w-5 h-5 text-${accentColor}-500 pointer-events-none`}
                      />
                      <Input
                        type="text"
                        name="venueName"
                        value={formData.venueName}
                        onChange={handleInputChange}
                        placeholder="e.g., Main Auditorium, Lab Block A"
                        className="h-12 text-base pl-12 pr-4 border-2 border-slate-200 focus:border-blue-500 focus:ring-blue-500/10 transition-all"
                      />
                    </div>
                  </div>

                  {/* Capacity */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Capacity
                    </label>
                    <div className="relative">
                      <Users
                        className={`absolute left-4 top-3.5 w-5 h-5 text-${accentColor}-500 pointer-events-none`}
                      />
                      <input
                        type="number"
                        name="capacity"
                        value={formData.capacity}
                        onChange={handleInputChange}
                        min="1"
                        placeholder="50"
                        className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-blue-500 focus:ring-blue-500/10 transition-all focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Location (Optional)
                    </label>
                    <div className="relative">
                      <MapPin
                        className={`absolute left-4 top-3.5 w-5 h-5 text-${accentColor}-500 pointer-events-none`}
                      />
                      <Input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="Building name or floor"
                        className="h-12 text-base pl-12 pr-4 border-2 border-slate-200 focus:border-blue-500 focus:ring-blue-500/10 transition-all"
                      />
                    </div>
                  </div>

                  {/* Coordinates */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Longitude (Optional)
                    </label>
                    <div className="relative">
                      <Map
                        className={`absolute left-4 top-3.5 w-5 h-5 text-${accentColor}-500 pointer-events-none`}
                      />
                      <input
                        type="number"
                        name="venueLongitude"
                        value={formData.venueLongitude || ""}
                        onChange={handleInputChange}
                        step="0.000001"
                        placeholder="e.g., 3.395833"
                        className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-blue-500 focus:ring-blue-500/10 transition-all focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Latitude (Optional)
                    </label>
                    <div className="relative">
                      <Map
                        className={`absolute left-4 top-3.5 w-5 h-5 text-${accentColor}-500 pointer-events-none`}
                      />
                      <input
                        type="number"
                        name="venueLatitude"
                        value={formData.venueLatitude || ""}
                        onChange={handleInputChange}
                        step="0.000001"
                        placeholder="e.g., 6.465422"
                        className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-blue-500 focus:ring-blue-500/10 transition-all focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Venue Type Selection */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Venue Type
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          venueType: "faculty",
                          typeId: "",
                        }))
                      }
                      className={`h-16 rounded-xl font-semibold transition-all flex items-center justify-center gap-3 ${
                        formData.venueType === "faculty"
                          ? `bg-gradient-to-r from-${accentColor}-600 to-${
                              accentColor === "emerald" ? "green" : "orange"
                            }-500 text-white shadow-lg`
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <Sparkles className="w-5 h-5" />
                      Faculty Venue
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          venueType: "department",
                          typeId: "",
                        }))
                      }
                      className={`h-16 rounded-xl font-semibold transition-all flex items-center justify-center gap-3 ${
                        formData.venueType === "department"
                          ? `bg-gradient-to-r from-${accentColor}-600 to-${
                              accentColor === "emerald" ? "green" : "orange"
                            }-500 text-white shadow-lg`
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <Building2 className="w-5 h-5" />
                      Department Venue
                    </button>
                  </div>
                </div>

                {/* Type Selection (Faculty or Department) */}
                {formData.venueType && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Select{" "}
                      {formData.venueType === "faculty"
                        ? "Faculty"
                        : "Department"}
                    </label>
                    <select
                      name="typeId"
                      value={formData.typeId}
                      onChange={handleInputChange}
                      disabled={loadingOptions}
                      className="w-full h-12 text-base px-4 border-2 border-slate-200 rounded-md focus:border-blue-500 focus:ring-blue-500/10 transition-all focus:outline-none appearance-none bg-white"
                    >
                      <option value="">
                        {loadingOptions
                          ? "Loading..."
                          : `Select ${
                              formData.venueType === "faculty"
                                ? "Faculty"
                                : "Department"
                            }`}
                      </option>
                      {typeOptions.map((option) => (
                        <option key={option.Id} value={option.Id}>
                          {option.Name} ({option.Code})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Venue Image Upload */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Venue Image (Optional)
                  </label>
                  {!venueImagePreview ? (
                    <label className="block">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isUploadingImage}
                        className="hidden"
                      />
                      <div className="border-2 border-dashed border-slate-300 rounded-xl p-10 text-center hover:border-blue-400 cursor-pointer transition-colors bg-slate-50">
                        <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                        <p className="text-sm font-medium text-slate-700">
                          {isUploadingImage
                            ? "Uploading..."
                            : "Click to upload venue image"}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          PNG, JPG up to 4MB
                        </p>
                      </div>
                    </label>
                  ) : (
                    <div className="relative border-2 border-slate-200 rounded-xl p-4 bg-slate-50">
                      <div className="flex items-center gap-4">
                        <img
                          src={venueImagePreview || "/placeholder.svg"}
                          alt="Venue preview"
                          className="h-20 w-20 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-900">
                            Image uploaded
                          </p>
                          <p className="text-xs text-slate-500">Ready to use</p>
                        </div>
                        <Button
                          type="button"
                          onClick={() => {
                            setVenueImagePreview(null);
                            setFormData((prev) => ({
                              ...prev,
                              venueImage: "",
                            }));
                          }}
                          variant="ghost"
                          size="icon"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Unavailability Schedule */}
            {step === 2 && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Unavailability Schedule
                  </h2>
                  <p className="text-slate-600">
                    Define when this venue is not available during the week
                  </p>
                </div>

                {/* Unavailability Day */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Unavailable Day
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {WEEKDAYS.map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            unavailabilityDay: day,
                          }))
                        }
                        className={`h-12 rounded-lg font-medium transition-all ${
                          formData.unavailabilityDay === day
                            ? `bg-gradient-to-r from-${accentColor}-600 to-${
                                accentColor === "emerald" ? "green" : "orange"
                              }-500 text-white shadow-lg`
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {day.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Select the day when this venue is unavailable
                  </p>
                </div>

                {/* Time Range */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Start Time
                    </label>
                    <div className="relative">
                      <Clock
                        className={`absolute left-4 top-3.5 w-5 h-5 text-${accentColor}-500 pointer-events-none`}
                      />
                      <input
                        type="time"
                        name="unavailabilityStartTime"
                        value={formData.unavailabilityStartTime}
                        onChange={handleInputChange}
                        className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-blue-500 focus:ring-blue-500/10 transition-all focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      End Time
                    </label>
                    <div className="relative">
                      <Clock
                        className={`absolute left-4 top-3.5 w-5 h-5 text-${accentColor}-500 pointer-events-none`}
                      />
                      <input
                        type="time"
                        name="unavailabilityEndTime"
                        value={formData.unavailabilityEndTime}
                        onChange={handleInputChange}
                        className="w-full h-12 text-base pl-12 pr-4 border-2 border-slate-200 rounded-md focus:border-blue-500 focus:ring-blue-500/10 transition-all focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Unavailability Reason */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Reason for Unavailability (Optional)
                  </label>
                  <div className="relative">
                    <AlertCircle
                      className={`absolute left-4 top-3.5 w-5 h-5 text-${accentColor}-500 pointer-events-none`}
                    />
                    <textarea
                      name="unavailabilityReason"
                      value={formData.unavailabilityReason}
                      onChange={handleInputChange}
                      placeholder="e.g., Maintenance, Reserved for special event"
                      rows={3}
                      className="w-full text-base pl-12 pr-4 py-3 border-2 border-slate-200 rounded-md focus:border-blue-500 focus:ring-blue-500/10 transition-all focus:outline-none resize-none"
                    />
                  </div>
                </div>

                {/* Summary Card */}
                <div
                  className={`p-6 bg-gradient-to-br from-${accentColor}-50 to-blue-50 border-2 border-${accentColor}-200 rounded-xl`}
                >
                  <h3
                    className={`font-bold text-${accentColor}-900 mb-4 flex items-center gap-2`}
                  >
                    <Sparkles className="w-5 h-5" />
                    Venue Summary
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-600">Venue:</span>
                      <span className="ml-2 font-semibold text-slate-900">
                        {formData.venueName}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600">Capacity:</span>
                      <span className="ml-2 font-semibold text-slate-900">
                        {formData.capacity} people
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600">Type:</span>
                      <span className="ml-2 font-semibold text-slate-900 capitalize">
                        {formData.venueType}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600">Unavailable:</span>
                      <span className="ml-2 font-semibold text-slate-900">
                        {formData.unavailabilityDay || "Not set"}
                      </span>
                    </div>
                    <div className="md:col-span-2">
                      <span className="text-slate-600">Time:</span>
                      <span className="ml-2 font-semibold text-slate-900">
                        {formData.unavailabilityStartTime} -{" "}
                        {formData.unavailabilityEndTime}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-10">
              {step > 1 && (
                <Button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  variant="outline"
                  className={`h-12 px-8 border-2 border-${accentColor}-300 text-${accentColor}-700 hover:bg-${accentColor}-50`}
                >
                  Previous
                </Button>
              )}
              {step < 2 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className={`ml-auto h-12 px-8 bg-gradient-to-r from-${accentColor}-600 to-${
                    accentColor === "emerald" ? "green" : "orange"
                  }-500 hover:from-${accentColor}-700 hover:to-${
                    accentColor === "emerald" ? "green" : "orange"
                  }-600 text-white font-semibold shadow-lg`}
                >
                  Next Step
                </Button>
              ) : (
                <Button
                  type="submit"
                  className={`ml-auto h-12 px-8 bg-gradient-to-r from-${accentColor}-600 to-${
                    accentColor === "emerald" ? "green" : "orange"
                  }-500 hover:from-${accentColor}-700 hover:to-${
                    accentColor === "emerald" ? "green" : "orange"
                  }-600 text-white font-semibold shadow-lg`}
                  disabled={createVenueMutation.isPending}
                >
                  {createVenueMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin">⏳</span> Creating Venue...
                    </span>
                  ) : (
                    "Create Venue"
                  )}
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
