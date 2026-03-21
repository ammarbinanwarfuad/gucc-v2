"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Edit, Users } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { CreateYearDialog } from "./CreateYearDialog";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";

interface Executive {
  _id: string;
  year: string;
  organizationType: "simple" | "campuses" | "wings";
  totalExecutives: number;
  createdAt: string;
}

export function YearsList() {
  const [executives, setExecutives] = useState<Executive[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchExecutives();
  }, []);

  const fetchExecutives = async () => {
    try {
      const response = await fetch("/api/admin/executives");
      if (response.ok) {
        const data = await response.json();
        setExecutives(data);
      } else {
        toast.error("Failed to fetch executives");
      }
    } catch (err) {
      console.error("Error fetching years:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/executives/${deleteTarget}`, {
        method: "DELETE"
      });
      if (response.ok) {
        toast.success(`Year ${deleteTarget} deleted successfully`);
        setDeleteTarget(null);
        fetchExecutives();
      } else {
        toast.error("Failed to delete year");
      }
    } catch (err) {
      console.error("Error deleting year:", err);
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
          <h2 className="text-2xl font-bold">Executive Years</h2>
          <p className="text-muted-foreground">Manage executive panel years and configurations</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Year
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {executives.map((exec) => (
          <Card key={exec._id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{exec.year}</span>
                <span className="text-sm font-normal text-muted-foreground capitalize">
                  {exec.organizationType}
                </span>
              </CardTitle>
              <CardDescription>
                <div className="flex items-center gap-2 mt-2">
                  <Users className="w-4 h-4" />
                  <span>{exec.totalExecutives} executives</span>
                </div>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link href={`/admin/executives/${exec.year}`}>
                    <Edit className="w-4 h-4 mr-2" />
                    Manage
                  </Link>
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteTarget(exec.year)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {executives.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No executive years found. Create one to get started.</p>
        </div>
      )}

      <CreateYearDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={fetchExecutives}
      />

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Year?"
        description={`This will permanently delete ${deleteTarget} and all executive positions for that year. This cannot be undone.`}
        confirmText={deleting ? "Deleting…" : "Delete"}
        variant="destructive"
      />
    </div>
  );
}
