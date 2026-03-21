"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Division {
  key: string;
  label: string;
  order: number;
  isDefault: boolean;
}

const DEFAULT_DIVISIONS: Record<string, Division[]> = {
  wings: [
    { key: "gucc", label: "GUCC", order: 0, isDefault: true },
    { key: "vgs", label: "VGS Wing", order: 1, isDefault: false },
  ],
  campuses: [
    { key: "main", label: "Main Campus", order: 0, isDefault: true },
    { key: "permanent", label: "Permanent Campus", order: 1, isDefault: false },
  ],
};

interface CreateYearDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateYearDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateYearDialogProps) {
  const [year, setYear] = useState("");
  const [organizationType, setOrganizationType] = useState<
    "simple" | "campuses" | "wings"
  >("wings");
  const [divisions, setDivisions] = useState<Division[]>(
    DEFAULT_DIVISIONS.wings
  );
  const [newLabel, setNewLabel] = useState("");
  const [loading, setLoading] = useState(false);

  const generateKey = (label: string) =>
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");

  const handleTypeChange = (value: "simple" | "campuses" | "wings") => {
    setOrganizationType(value);
    setDivisions(DEFAULT_DIVISIONS[value] ?? []);
    setNewLabel("");
  };

  const handleAddDivision = () => {
    if (!newLabel.trim()) return;
    const key = generateKey(newLabel);
    if (divisions.some((d) => d.key === key)) {
      toast.error("A division with this key already exists");
      return;
    }
    setDivisions([
      ...divisions,
      { key, label: newLabel.trim(), order: divisions.length, isDefault: false },
    ]);
    setNewLabel("");
  };

  const handleRemoveDivision = (key: string) => {
    const wasDefault = divisions.find((d) => d.key === key)?.isDefault;
    const updated = divisions
      .filter((d) => d.key !== key)
      .map((d, i) => ({ ...d, order: i }));
    if (wasDefault && updated.length > 0) updated[0].isDefault = true;
    setDivisions(updated);
  };

  const handleLabelChange = (key: string, label: string) => {
    setDivisions(divisions.map((d) => (d.key === key ? { ...d, label } : d)));
  };

  const handleSetDefault = (key: string) => {
    setDivisions(divisions.map((d) => ({ ...d, isDefault: d.key === key })));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!year.trim()) return;
    if (organizationType !== "simple" && divisions.length === 0) {
      toast.error("Add at least one division");
      return;
    }
    setLoading(true);

    try {
      const response = await fetch("/api/admin/executives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year: year.trim(),
          organizationType,
          divisions: organizationType === "simple" ? [] : divisions,
        }),
      });

      if (response.ok) {
        toast.success(`Year ${year} created successfully`);
        setYear("");
        setOrganizationType("wings");
        setDivisions(DEFAULT_DIVISIONS.wings);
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
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Year</DialogTitle>
          <DialogDescription>
            Set up a new executive panel year with its divisions / wings
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Year input */}
          <div className="space-y-1.5">
            <Label htmlFor="year">Year</Label>
            <Input
              id="year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="e.g. 2026"
              required
            />
          </div>

          {/* Org type */}
          <div className="space-y-1.5">
            <Label>Organization Type</Label>
            <Select value={organizationType} onValueChange={handleTypeChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="simple">Simple (no divisions)</SelectItem>
                <SelectItem value="wings">Wings (e.g. GUCC + VGS)</SelectItem>
                <SelectItem value="campuses">
                  Campuses (e.g. City + Permanent)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Division builder — shown for wings/campuses */}
          {organizationType !== "simple" && (
            <div className="space-y-3">
              <Label>Divisions / Tabs</Label>

              <div className="space-y-2">
                {divisions.map((div) => (
                  <div
                    key={div.key}
                    className="flex items-center gap-2 p-2 border rounded-md bg-muted/30"
                  >
                    <Input
                      value={div.label}
                      onChange={(e) =>
                        handleLabelChange(div.key, e.target.value)
                      }
                      className="flex-1 h-8"
                    />
                    <span className="text-xs text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded shrink-0">
                      {div.key}
                    </span>
                    {div.isDefault ? (
                      <Badge variant="default" className="text-xs shrink-0">
                        Default
                      </Badge>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-xs h-6 px-2 shrink-0"
                        onClick={() => handleSetDefault(div.key)}
                      >
                        Set Default
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive shrink-0"
                      onClick={() => handleRemoveDivision(div.key)}
                      disabled={div.isDefault && divisions.length > 1}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Add new division inline */}
              <div className="flex gap-2">
                <Input
                  placeholder="Add division (e.g. CSS Wing)"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddDivision();
                    }
                  }}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddDivision}
                  disabled={!newLabel.trim()}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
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
