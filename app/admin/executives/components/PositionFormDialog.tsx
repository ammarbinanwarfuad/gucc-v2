"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
interface Person {
  _id: string;
  name: string;
  studentId?: string;
}

interface Position {
  _id: string;
  personId: string | { _id: string };
  year: string;
  position: string;
  divisionKey?: string;
  divisionLabel?: string;
  displayOrder?: number;
  startDate?: string;
  endDate?: string;
}

interface PositionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  position?: Position;
  onSuccess: () => void;
}

export function PositionFormDialog({ open, onOpenChange, position, onSuccess }: PositionFormDialogProps) {
  const [loading, setLoading] = useState(false);
  const [divisions, setDivisions] = useState<{ key: string; label: string }[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);
  const [years, setYears] = useState<{ year: string; organizationType: string }[]>([]);
  
  const [formData, setFormData] = useState({
    personId: position ? (typeof position.personId === 'string' ? position.personId : position.personId._id) : "",
    year: position?.year || "",
    position: position?.position || "",
    divisionKey: position?.divisionKey || "",
    divisionLabel: position?.divisionLabel || "",
    displayOrder: position?.displayOrder || 0,
    startDate: position?.startDate ? new Date(position.startDate).toISOString().split("T")[0] : "",
    endDate: position?.endDate ? new Date(position.endDate).toISOString().split("T")[0] : "",
  });

  // Fetch persons
  useEffect(() => {
    const fetchPersons = async () => {
      try {
        const res = await fetch("/api/admin/persons");
        if (res.ok) {
          const data = await res.json();
          setPersons(data.persons || []);
        }
      } catch (error) {
        console.error("Failed to fetch persons:", error);
      }
    };
    if (open) fetchPersons();
  }, [open]);

  // Fetch years
  useEffect(() => {
    const fetchYears = async () => {
      try {
        const res = await fetch("/api/admin/executives");
        if (res.ok) {
          const data = await res.json();
          setYears(data || []);
        }
      } catch (error) {
        console.error("Failed to fetch years:", error);
      }
    };
    if (open) fetchYears();
  }, [open]);

  // Fetch divisions when year changes
  useEffect(() => {
    const fetchDivisions = async () => {
      if (!formData.year) {
        setDivisions([]);
        return;
      }

      try {
        const res = await fetch(`/api/admin/executives/${formData.year}`);
        if (res.ok) {
          const data = await res.json();
          if (data.organizationType !== "simple" && data.orgConfig?.divisions) {
            setDivisions(data.orgConfig.divisions);
          } else {
            setDivisions([]);
          }
        }
      } catch (error) {
        console.error("Failed to fetch divisions:", error);
        setDivisions([]);
      }
    };
    fetchDivisions();
  }, [formData.year]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        displayOrder: parseInt(formData.displayOrder.toString()),
        startDate: formData.startDate || undefined,
        endDate: formData.endDate || undefined,
      };

      const url = position
        ? `/api/admin/positions/${position._id}`
        : "/api/admin/positions";
      const method = position ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to save position");
      }

      toast.success(position ? "Position updated successfully" : "Position assigned successfully");

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to save position";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const selectedPerson = persons.find((p) => p._id === formData.personId);
  const selectedYear = years.find((y) => y.year === formData.year);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{position ? "Edit Position" : "Assign Position"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Person Selector */}
          <div className="space-y-2">
            <Label htmlFor="personId">Person *</Label>
            <Select value={formData.personId} onValueChange={(value) => setFormData({ ...formData, personId: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select person" />
              </SelectTrigger>
              <SelectContent>
                {persons.map((person) => (
                  <SelectItem key={person._id} value={person._id}>
                    {person.name} {person.studentId && `(${person.studentId})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Year Selector */}
          <div className="space-y-2">
            <Label htmlFor="year">Year *</Label>
            <Select value={formData.year} onValueChange={(value) => setFormData({ ...formData, year: value, divisionKey: "", divisionLabel: "" })}>
              <SelectTrigger>
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year.year} value={year.year}>
                    {year.year} ({year.organizationType})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Position */}
          <div className="space-y-2">
            <Label htmlFor="position">Position *</Label>
            <Input
              id="position"
              value={formData.position}
              onChange={(e) => setFormData({ ...formData, position: e.target.value })}
              placeholder="e.g., President, Vice President"
              required
            />
          </div>

          {/* Division (if applicable) */}
          {divisions.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="division">Division</Label>
              <Select
                value={formData.divisionKey}
                onValueChange={(value) => {
                  const division = divisions.find((d) => d.key === value);
                  setFormData({
                    ...formData,
                    divisionKey: value,
                    divisionLabel: division?.label || "",
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select division" />
                </SelectTrigger>
                <SelectContent>
                  {divisions.map((division) => (
                    <SelectItem key={division.key} value={division.key}>
                      {division.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Display Order */}
          <div className="space-y-2">
            <Label htmlFor="displayOrder">Display Order</Label>
            <Input
              id="displayOrder"
              type="number"
              value={formData.displayOrder}
              onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
              placeholder="0"
            />
            <p className="text-xs text-muted-foreground">Lower numbers appear first</p>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !formData.personId || !formData.year || !formData.position}>
              {loading ? "Saving..." : position ? "Update" : "Assign"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
