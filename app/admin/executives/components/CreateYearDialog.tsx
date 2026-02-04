"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

interface CreateYearDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateYearDialog({ open, onOpenChange, onSuccess }: CreateYearDialogProps) {
  const [year, setYear] = useState("");
  const [organizationType, setOrganizationType] = useState<"simple" | "campuses" | "wings">("simple");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/admin/executives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year,
          organizationType,
          divisions: organizationType === "wings" 
            ? [
                { key: "gucc", label: "GUCC", order: 1, isDefault: true },
                { key: "vgs", label: "VGS", order: 2 }
              ]
            : organizationType === "campuses"
            ? [
                { key: "city", label: "City Campus", order: 1, isDefault: true },
                { key: "permanent", label: "Permanent Campus", order: 2 }
              ]
            : []
        })
      });

      if (response.ok) {
        toast.success(`Year ${year} created successfully`);
        setYear("");
        setOrganizationType("simple");
        onOpenChange(false);
        onSuccess();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to create year");
      }
    } catch {
      toast.error("Error creating year");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Year</DialogTitle>
          <DialogDescription>
            Add a new executive panel year with organizational structure
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="year">Year</Label>
            <Input
              id="year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2025"
              required
            />
          </div>

          <div>
            <Label htmlFor="organizationType">Organization Type</Label>
            <Select value={organizationType} onValueChange={(value) => setOrganizationType(value as "simple" | "campuses" | "wings")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="simple">Simple (No divisions)</SelectItem>
                <SelectItem value="campuses">Campuses</SelectItem>
                <SelectItem value="wings">Wings</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Year"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
