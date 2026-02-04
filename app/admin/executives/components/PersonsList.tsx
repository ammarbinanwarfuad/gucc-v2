"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PersonFormDialog } from "./PersonFormDialog";

interface Person {
  _id: string;
  name: string;
  type: "student" | "faculty";
  studentId?: string;
  email?: string;
  avatarUrl?: string;
  isActive: boolean;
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

  useEffect(() => {
    fetchPersons();
  }, [search]);

  const fetchPersons = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      
      const response = await fetch(`/api/admin/persons?${params}`);
      if (response.ok) {
        const data = await response.json();
        setPersons(data.persons);
      } else {
        toast.error("Failed to fetch persons");
      }
    } catch (err) {
      console.error("Error fetching persons:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? This will also delete all their positions.`)) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/persons/${id}`, {
        method: "DELETE"
      });

      if (response.ok) {
        toast.success(`${name} deleted successfully`);
        fetchPersons();
      } else {
        toast.error("Failed to delete person");
      }
    } catch (err) {
      console.error("Error deleting person:", err);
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
              <th className="text-left p-4">ID/Email</th>
              <th className="text-left p-4">Status</th>
              <th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {persons.map((person) => (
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
                    {person.type}
                  </Badge>
                </td>
                <td className="p-4 text-sm text-muted-foreground">
                  {person.studentId || person.email || "-"}
                </td>
                <td className="p-4">
                  <Badge variant={person.isActive ? "default" : "outline"}>
                    {person.isActive ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => {
                      setSelectedPerson(person as unknown as { _id: string; name: string; type: string; [key: string]: unknown });
                      setDialogOpen(true);
                    }}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(person._id, person.name)}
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
    </div>
  );
}
