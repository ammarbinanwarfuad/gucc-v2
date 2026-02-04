"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Position {
  _id: string;
  year: string;
  position: string;
  divisionKey?: string;
  divisionLabel?: string;
  displayOrder: number;
  personId: {
    _id: string;
    name: string;
    type: "student" | "faculty";
    studentId?: string;
  };
}

export function PositionsList() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);
  const [yearFilter, setYearFilter] = useState("");
  const [years, setYears] = useState<string[]>([]);

  useEffect(() => {
    fetchYears();
  }, []);

  useEffect(() => {
    if (yearFilter) {
      fetchPositions();
    }
  }, [yearFilter]);

  const fetchYears = async () => {
    try {
      const response = await fetch("/api/admin/executives");
      if (response.ok) {
        const data = await response.json();
        const yearsList = data.map((exec: { year: string }) => exec.year);
        setYears(yearsList);
        if (yearsList.length > 0) {
          setYearFilter(yearsList[0]);
        }
      }
    } catch (error) {
      toast.error("Error fetching years");
    }
  };

  const fetchPositions = async () => {
    try {
      const params = new URLSearchParams();
      if (yearFilter) params.append("year", yearFilter);
      
      const response = await fetch(`/api/admin/positions?${params}`);
      if (response.ok) {
        const data = await response.json();
        setPositions(data.positions);
      } else {
        toast.error("Failed to fetch positions");
      }
    } catch (err) {
      console.error("Error fetching positions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, personName: string, position: string) => {
    if (!confirm(`Remove ${personName} from ${position}?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/positions/${id}`, {
        method: "DELETE"
      });

      if (response.ok) {
        toast.success("Position removed successfully");
        fetchPositions();
      } else {
        toast.error("Failed to remove position");
      }
    } catch (error) {
      toast.error("Error removing position");
    }
  };

  if (loading && yearFilter) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Positions</h2>
          <p className="text-muted-foreground">Manage position assignments for each year</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Assign Position
        </Button>
      </div>

      <div className="mb-4">
        <Select value={yearFilter} onValueChange={setYearFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select year" />
          </SelectTrigger>
          <SelectContent>
            {years.map((year) => (
              <SelectItem key={year} value={year}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-4">Person</th>
              <th className="text-left p-4">Position</th>
              <th className="text-left p-4">Division</th>
              <th className="text-left p-4">Type</th>
              <th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {positions.map((pos) => (
              <tr key={pos._id} className="border-t hover:bg-muted/50">
                <td className="p-4">
                  <div>
                    <div className="font-medium">{pos.personId.name}</div>
                    {pos.personId.studentId && (
                      <div className="text-sm text-muted-foreground">
                        {pos.personId.studentId}
                      </div>
                    )}
                  </div>
                </td>
                <td className="p-4">{pos.position}</td>
                <td className="p-4">
                  {pos.divisionLabel ? (
                    <Badge variant="outline">{pos.divisionLabel}</Badge>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>
                <td className="p-4">
                  <Badge variant={pos.personId.type === "student" ? "default" : "secondary"}>
                    {pos.personId.type}
                  </Badge>
                </td>
                <td className="p-4">
                  <div className="flex justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(pos._id, pos.personId.name, pos.position)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {positions.length === 0 && yearFilter && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No positions found for {yearFilter}.</p>
        </div>
      )}
    </div>
  );
}
