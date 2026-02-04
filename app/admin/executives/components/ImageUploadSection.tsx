"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Upload, X } from "lucide-react";
import Image from "next/image";

interface ImageUploadSectionProps {
  currentUrl?: string;
  currentPosition?: { x: number; y: number };
  currentScale?: number;
  onUpload: (url: string, publicId: string) => void;
  onPositionChange: (position: { x: number; y: number }, scale: number) => void;
}

export function ImageUploadSection({
  currentUrl,
  currentPosition = { x: 50, y: 50 },
  currentScale = 1,
  onUpload,
  onPositionChange,
}: ImageUploadSectionProps) {
  const [uploading, setUploading] = useState(false);
  const [position, setPosition] = useState(currentPosition);
  const [scale, setScale] = useState(currentScale);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be less than 5MB");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/executives/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Upload failed");
      }

      const data = await res.json();
      onUpload(data.url, data.publicId);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handlePositionChange = (axis: "x" | "y", value: number[]) => {
    const newPosition = { ...position, [axis]: value[0] };
    setPosition(newPosition);
    onPositionChange(newPosition, scale);
  };

  const handleScaleChange = (value: number[]) => {
    setScale(value[0]);
    onPositionChange(position, value[0]);
  };

  const handleRemove = async () => {
    if (!currentUrl) return;

    if (confirm("Are you sure you want to remove this image?")) {
      onUpload("", "");
      setPosition({ x: 50, y: 50 });
      setScale(1);
    }
  };

  return (
    <div className="space-y-4">
      {/* Image Preview */}
      {currentUrl && (
        <div className="relative w-48 h-48 mx-auto rounded-lg overflow-hidden border">
          <Image
            src={currentUrl}
            alt="Preview"
            fill
            className="object-cover"
            style={{
              objectPosition: `${position.x}% ${position.y}%`,
              transform: `scale(${scale})`,
            }}
          />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2"
            onClick={handleRemove}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Upload Button */}
      <div className="flex justify-center">
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => document.getElementById("image-upload")?.click()}
        >
          <Upload className="w-4 h-4 mr-2" />
          {uploading ? "Uploading..." : currentUrl ? "Change Image" : "Upload Image"}
        </Button>
        <input
          id="image-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Position Controls */}
      {currentUrl && (
        <div className="space-y-4 pt-4 border-t">
          <div className="space-y-2">
            <Label>Horizontal Position: {position.x}%</Label>
            <Slider
              value={[position.x]}
              onValueChange={(value) => handlePositionChange("x", value)}
              min={0}
              max={100}
              step={1}
            />
          </div>

          <div className="space-y-2">
            <Label>Vertical Position: {position.y}%</Label>
            <Slider
              value={[position.y]}
              onValueChange={(value) => handlePositionChange("y", value)}
              min={0}
              max={100}
              step={1}
            />
          </div>

          <div className="space-y-2">
            <Label>Scale: {scale.toFixed(2)}x</Label>
            <Slider
              value={[scale]}
              onValueChange={handleScaleChange}
              min={0.5}
              max={2}
              step={0.1}
            />
          </div>
        </div>
      )}
    </div>
  );
}
