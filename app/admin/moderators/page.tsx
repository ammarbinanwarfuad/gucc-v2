"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2 } from "lucide-react";
import { isSuperadmin } from "@/lib/auth/roles";

interface Moderator {
  _id: string;
  name: string;
  email: string;
  roles: string[];
  createdAt: string;
}

export default function AdminModeratorsPage() {
  const { data: session } = useSession();
  const [moderators, setModerators] = useState<Moderator[]>([]);
  const [editingModerator, setEditingModerator] = useState<Moderator | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; modId: string | null }>({ isOpen: false, modId: null });
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    if (session) {
      fetchModerators();
    }
  }, [session]);

  async function fetchModerators() {
    try {
      const res = await fetch("/api/admin/moderators");
      if (res.ok) {
        const data = await res.json();
        setModerators(data);
      }
    } catch (error) {
      console.error("Error fetching moderators:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const res = await fetch("/api/admin/moderators", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        fetchModerators();
        setIsDialogOpen(false);
        resetForm();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to create moderator");
      }
    } catch (error) {
      console.error("Error creating moderator:", error);
      toast.error("Failed to create moderator");
    }
  }

  function confirmDelete(id: string) {
    setDeleteConfirm({ isOpen: true, modId: id });
  }

  async function handleDelete() {
    if (!deleteConfirm.modId) return;

    try {
      const res = await fetch(`/api/admin/moderators/${deleteConfirm.modId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchModerators();
        toast.success("Moderator removed successfully!");
      } else {
        toast.error("Failed to remove moderator");
      }
    } catch (error) {
      console.error("Error deleting moderator:", error);
      toast.error("Failed to remove moderator");
    }
  }

  function resetForm() {
    setFormData({
      name: "",
      email: "",
      password: "",
    });
  }

  if (!session || !isSuperadmin(session.user)) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-red-600">Access Denied</h2>
        <p className="text-gray-600 mt-2">
          Only superadmins can manage moderators.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Moderators Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Add and remove moderators (Superadmin only)
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Moderator
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white dark:bg-gray-800 sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-gray-900 dark:text-white">Create New Moderator</DialogTitle>
              <DialogDescription className="text-gray-600 dark:text-gray-400">
                Add a new moderator account
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Name
                </Label>
                <Input
                  id="name"
                  placeholder="Enter moderator name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="moderator@gucc.edu"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Min. 6 characters"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  required
                  minLength={6}
                  className="w-full"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Create Moderator</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : moderators.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No moderators found
                </TableCell>
              </TableRow>
            ) : (
              moderators.map((mod) => (
                <TableRow key={mod._id}>
                  <TableCell className="font-medium">{mod.name}</TableCell>
                  <TableCell>{mod.email}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {mod.roles.map((role) => (
                        <Badge key={role} variant="secondary">
                          {role}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    {new Date(mod.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {!mod.roles.includes("superadmin") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => confirmDelete(mod._id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmationModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, modId: null })}
        onConfirm={handleDelete}
        title="Remove Moderator"
        description="Are you sure you want to remove this moderator? This action cannot be undone."
        confirmText="Remove"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
}
