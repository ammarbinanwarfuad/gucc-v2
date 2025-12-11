"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, Loader2, Link } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
}

export function ImageUpload({ value, onChange, label = "Upload Image" }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(value || null);
  const [urlInput, setUrlInput] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log("Starting upload for file:", file.name);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      console.log("Uploading to /api/admin/upload...");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      console.log("Upload response status:", res.status);
      const data = await res.json();
      console.log("Upload response data:", data);

      if (res.ok) {
        setPreview(data.url);
        onChange(data.url);
        toast.success("Image uploaded successfully!");
      } else {
        toast.error(`Upload failed: ${data.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  }

  function handleUrlSubmit() {
    if (urlInput.trim()) {
      console.log("Setting image URL:", urlInput.trim());
      setPreview(urlInput.trim());
      onChange(urlInput.trim());
      setUrlInput("");
      setShowUrlInput(false);
      toast.success("Image URL set successfully!");
    } else {
      toast.error("Please enter a valid URL");
    }
  }

  function handleRemove() {
    setPreview(null);
    onChange("");
  }

  return (
    <div className="space-y-4">
      <Label className="text-gray-900 dark:text-gray-100">{label}</Label>
      {preview ? (
        <div className="relative w-full h-64 border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
          <Image
            src={preview}
            alt="Uploaded image"
            fill
            className="object-cover"
          />
          <Button
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2"
            onClick={handleRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <Input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={isUploading}
              className="flex-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
            />
            {isUploading && <Loader2 className="h-4 w-4 animate-spin" />}
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
            <span className="text-xs text-gray-500 dark:text-gray-400">or</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
          </div>

          {showUrlInput ? (
            <div className="flex gap-2">
              <Input
                type="url"
                placeholder="Paste image URL here..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleUrlSubmit()}
                className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
              />
              <Button onClick={handleUrlSubmit} size="sm">
                <Link className="h-4 w-4 mr-1" />
                Set
              </Button>
              <Button
                onClick={() => setShowUrlInput(false)}
                variant="outline"
                size="sm"
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              onClick={() => setShowUrlInput(true)}
              variant="outline"
              className="w-full"
            >
              <Link className="h-4 w-4 mr-2" />
              Use Image URL
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
