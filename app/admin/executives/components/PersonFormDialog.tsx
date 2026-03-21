"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ImageUploadSection } from "./ImageUploadSection";

interface PersonFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  person?: {
    _id: string;
    name: string;
    type: string;
    email?: string;
    studentId?: string;
    designation?: string;
    photoUrl?: string;
    achievements?: string[];
    skills?: string[];
    contact?: string;
    avatarUrl?: string;
    avatarPublicId?: string;
    avatarPosition?: { x: number; y: number };
    avatarScale?: number;
    linkedin?: string;
    github?: string;
    twitter?: string;
    facebook?: string;
    mail?: string;
    bio?: string;
    isActive?: boolean;
    [key: string]: unknown;
  };
  onSuccess: () => void;
}

export function PersonFormDialog({ open, onOpenChange, person, onSuccess }: PersonFormDialogProps) {
  const [loading, setLoading] = useState(false);

  const buildFormData = (p: typeof person) => ({
    name: p?.name || "",
    type: p?.type || "student",
    studentId: p?.studentId || "",
    email: p?.email || "",
    contact: p?.contact || "",
    designation: p?.designation || "",
    avatarUrl: p?.avatarUrl || "",
    avatarPublicId: p?.avatarPublicId || "",
    avatarPosition: p?.avatarPosition || { x: 50, y: 50 },
    avatarScale: p?.avatarScale || 1,
    linkedin: p?.linkedin || "",
    github: p?.github || "",
    twitter: p?.twitter || "",
    facebook: p?.facebook || "",
    mail: p?.mail || "",
    bio: p?.bio || "",
    achievements: p?.achievements?.join("\n") || "",
    skills: p?.skills?.join(", ") || "",
    isActive: p?.isActive ?? true,
  });

  const [formData, setFormData] = useState(buildFormData(person));

  // Reset form whenever the dialog opens or the target person changes
  useEffect(() => {
    if (open) {
      setFormData(buildFormData(person));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, person?._id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        achievements: formData.achievements
          .split("\n")
          .map((a: string) => a.trim())
          .filter(Boolean),
        skills: formData.skills
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean),
      };

      const url = person
        ? `/api/admin/persons/${person._id}`
        : "/api/admin/persons";
      const method = person ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to save person");
      }

      toast.success(person ? "Person updated successfully" : "Person created successfully");

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to save person";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (url: string, publicId: string) => {
    setFormData((prev) => ({
      ...prev,
      avatarUrl: url,
      avatarPublicId: publicId,
    }));
  };

  const handleImagePositionChange = (position: { x: number; y: number }, scale: number) => {
    setFormData((prev) => ({
      ...prev,
      avatarPosition: position,
      avatarScale: scale,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{person ? "Edit Person" : "Add New Person"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg text-foreground">Basic Information</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Type *</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="faculty">Faculty</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {formData.type === "student" && (
                <div className="space-y-2">
                  <Label htmlFor="studentId">Student ID</Label>
                  <Input
                    id="studentId"
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    placeholder="9-digit ID"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact">Contact</Label>
                <Input
                  id="contact"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                />
              </div>

              {formData.type === "faculty" && (
                <div className="space-y-2">
                  <Label htmlFor="designation">Designation</Label>
                  <Input
                    id="designation"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="e.g., Professor, Lecturer"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg text-foreground">Profile Picture</h3>
            <ImageUploadSection
              currentUrl={formData.avatarUrl}
              currentPosition={formData.avatarPosition}
              currentScale={formData.avatarScale}
              onUpload={handleImageUpload}
              onPositionChange={handleImagePositionChange}
            />
          </div>

          {/* Social Links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg text-foreground">Social Links</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn</Label>
                <Input
                  id="linkedin"
                  value={formData.linkedin}
                  onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="github">GitHub</Label>
                <Input
                  id="github"
                  value={formData.github}
                  onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                  placeholder="https://github.com/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="twitter">Twitter</Label>
                <Input
                  id="twitter"
                  value={formData.twitter}
                  onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                  placeholder="https://twitter.com/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="facebook">Facebook</Label>
                <Input
                  id="facebook"
                  value={formData.facebook}
                  onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                  placeholder="https://facebook.com/..."
                />
              </div>

              <div className="space-y-2 col-span-2">
                <Label htmlFor="mail">Email (Public)</Label>
                <Input
                  id="mail"
                  type="email"
                  value={formData.mail}
                  onChange={(e) => setFormData({ ...formData, mail: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Bio & Details */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg text-foreground">Additional Information</h3>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                rows={4}
                placeholder="Brief biography..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="achievements">Achievements (one per line)</Label>
              <Textarea
                id="achievements"
                value={formData.achievements}
                onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
                rows={4}
                placeholder="Achievement 1&#10;Achievement 2&#10;Achievement 3"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills">Skills (comma-separated)</Label>
              <Input
                id="skills"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                placeholder="React, Node.js, Python, etc."
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : person ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
