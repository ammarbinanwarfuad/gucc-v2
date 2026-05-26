/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Edit, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { PersonFormDialog } from "./PersonFormDialog";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";

interface Person {
  _id: string;
  name: string;
  type: "student" | "faculty";
  studentId?: string;
  email?: string;
  avatarUrl?: string;
  isActive: boolean;
  latestYear?: string;
  years?: string[];
}

export function PersonsList() {
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<{
    _id: string;
    name: string;
    type: string;
    [key: string]: unknown;
  } | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<Person | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sortPersons = (list: Person[]) => {
    // Faculty: sorted by latestYear ascending (2016 first → 2025 last)
    const faculty = list
      .filter((p) => p.type === "faculty")
      .sort((a, b) => {
        const yA = a.latestYear ?? "0000";
        const yB = b.latestYear ?? "0000";
        if (yA !== yB) return yA.localeCompare(yB);
        return a.name.localeCompare(b.name);
      });
    // Students: sorted by studentId ascending
    const students = list
      .filter((p) => p.type !== "faculty")
      .sort((a, b) => {
        const idA = a.studentId ?? "";
        const idB = b.studentId ?? "";
        if (idA && idB) return idA.localeCompare(idB);
        if (idA) return -1;
        if (idB) return 1;
        return a.name.localeCompare(b.name);
      });
    return [...faculty, ...students];
  };

  const fetchPersons = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      params.append("limit", "2000");

      const response = await fetch(`/api/admin/persons?${params}`);
      if (response.ok) {
        const data = await response.json();
        setPersons(sortPersons(data.persons));
      } else {
        toast.error("Failed to fetch persons");
      }
    } catch (err) {
      console.error("Error fetching persons:", err);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchPersons();
  }, [fetchPersons]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/persons/${deleteTarget._id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        toast.success(`${deleteTarget.name} deleted successfully`);
        setDeleteTarget(null);
        fetchPersons();
      } else {
        toast.error("Failed to delete person");
      }
    } catch (err) {
      console.error("Error deleting person:", err);
      toast.error("Something went wrong");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Persons</h2>
          <p className="text-muted-foreground">Manage individual persons (students and faculty)</p>
        </div>
        <Button onClick={() => {
          setSelectedPerson(undefined);
          setDialogOpen(true);
        }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Person
        </Button>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, student ID, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-4">Name</th>
              <th className="text-left p-4">Type</th>
              <th className="text-left p-4">ID / Email</th>
              <th className="text-left p-4">Years Active</th>
              <th className="text-left p-4">Status</th>
              <th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {persons.map((person) => {
              const sortedYears = (person.years ?? []).slice().sort();
              const yearRange =
                sortedYears.length === 0
                  ? "—"
                  : sortedYears.length === 1
                    ? sortedYears[0]
                    : `${sortedYears[0]}–${sortedYears[sortedYears.length - 1]}`;
              return (
                <tr key={person._id} className="border-t hover:bg-muted/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      {person.avatarUrl && (
                        <img
                          src={person.avatarUrl}
                          alt={person.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      )}
                      <span className="font-medium">{person.name}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge variant={person.type === "student" ? "default" : "secondary"}>
                      {person.type === "faculty" ? "👨‍🏫 Faculty" : "🎓 Student"}
                    </Badge>
                  </td>
                  <td className="p-4 text-sm text-muted-foreground">
                    {person.studentId || person.email || "-"}
                  </td>
                  <td className="p-4">
                    <span className="text-sm font-medium">{yearRange}</span>
                    {sortedYears.length > 0 && (
                      <span className="ml-1 text-xs text-muted-foreground">
                        ({sortedYears.length} yr{sortedYears.length !== 1 ? "s" : ""})
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <Badge variant={person.isActive ? "default" : "outline"}>
                      {person.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      {person.studentId && (
                        <Link href={`/executives/profile/${person.studentId}`} target="_blank">
                          <Button variant="ghost" size="sm" title="View public profile">
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </Link>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedPerson(person as unknown as { _id: string; name: string; type: string;[key: string]: unknown });
                          setDialogOpen(true);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(person)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {persons.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No persons found.</p>
        </div>
      )}

      <PersonFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        person={selectedPerson}
        onSuccess={fetchPersons}
      />

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Person?"
        description={`This will permanently delete ${deleteTarget?.name ?? "this person"} and all their position records across all years.`}
        confirmText={deleting ? "Deleting…" : "Delete"}
        variant="destructive"
      />
    </div>
  );
}
