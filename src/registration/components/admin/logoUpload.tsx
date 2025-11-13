"use client";

import type React from "react";

import { useState } from "react";
import { Upload, X, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { api_base_url } from "@/lib/constants/constant";

interface LogoUploadProps {
  onUpload: (url: string) => void;
  logoPreview: string | null;
  setLogoPreview: (preview: string | null) => void;
}

export function LogoUpload({
  onUpload,
  logoPreview,
  setLogoPreview,
}: LogoUploadProps) {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (4MB max)
    if (file.size > 4 * 1024 * 1024) {
      toast.error("File size must be less than 4MB");
      return;
    }

    setIsUploading(true);

    try {
      const timestamp = Date.now();
      const filename = `university-logos/${timestamp}-${file.name}`;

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

      if (!signedUrl) {
        toast.error("No signed URL received from server");
        return;
      }

      const uploadResponse = await fetch(signedUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!uploadResponse.ok) {
        toast.error("Failed to upload file to Supabase");
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("university-assets")
        .getPublicUrl(filename);

      const publicUrl = publicUrlData?.publicUrl;

      if (publicUrl) {
        setLogoPreview(publicUrl);
        onUpload(publicUrl);
        toast.success("Logo uploaded successfully!");
      }
    } catch (err) {
      console.error("[v0] Upload exception:", err);
      toast.error("An error occurred during upload");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveLogo = () => {
    setLogoPreview(null);
    onUpload("");
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-semibold text-slate-700 mb-3">
        University Logo
      </label>

      {!logoPreview ? (
        <label className="block">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={isUploading}
            className="hidden"
          />
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-400 cursor-pointer transition-colors">
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">
              {isUploading ? "Uploading..." : "Click to upload logo"}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              PNG, JPG, GIF up to 4MB
            </p>
          </div>
        </label>
      ) : (
        <div className="relative w-full">
          <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 flex items-center gap-4">
            <ImageIcon className="w-12 h-12 text-blue-600 flex-shrink-0" />
            <img
              src={logoPreview || "/placeholder.svg"}
              alt="Logo preview"
              className="h-16 w-16 object-contain rounded"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">
                Logo uploaded
              </p>
              <p className="text-xs text-slate-500">Ready to use</p>
            </div>
            <Button
              type="button"
              onClick={handleRemoveLogo}
              disabled={isUploading}
              variant="ghost"
              size="icon"
              className="flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
