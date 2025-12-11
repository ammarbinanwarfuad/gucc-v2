"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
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
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import Image from "next/image";

interface Collaboration {
  _id: string;
  name: string;
  imageUrl: string;
  description: string;
  order?: number;
  isFeatured?: boolean;
}

export default function AdminCollaborationsPage() {
  const [collaborations, setCollaborations] = useState<Collaboration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; collabId: string | null }>({ isOpen: false, collabId: null });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCollab, setEditingCollab] = useState<Collaboration | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    imageUrl: "",
    isFeatured: false,
  });

  useEffect(() => {
    fetchCollaborations();
  }, []);

  async function fetchCollaborations() {
    try {
      const res = await fetch("/api/admin/collaborations");
      if (res.ok) {
        const data = await res.json();
        setCollaborations(data);
      }
    } catch (error) {
      console.error("Error fetching collaborations:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      toast.error("Please enter organization name");
      return;
    }
    if (!formData.description.trim()) {
      toast.error("Please enter description");
      return;
    }
    if (!formData.imageUrl.trim()) {
      toast.error("Please upload or add an image URL");
      return;
    }

    const method = editingCollab ? "PUT" : "POST";
    const url = editingCollab
      ? `/api/admin/collaborations/${editingCollab._id}`
      : "/api/admin/collaborations";

    try {
      console.log("Submitting collaboration:", formData);
      console.log("isFeatured value:", formData.isFeatured, "Type:", typeof formData.isFeatured);
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      console.log("Response:", data);
      console.log("Response isFeatured:", data.isFeatured);

      if (res.ok) {
        toast.success("Collaboration saved successfully!");
        fetchCollaborations();
        setIsDialogOpen(false);
        resetForm();
      } else {
        toast.error(`Error: ${data.error || "Failed to save collaboration"}`);
      }
    } catch (error) {
      console.error("Error saving collaboration:", error);
      toast.error("Failed to save collaboration");
    }
  }

  function confirmDelete(id: string) {
    setDeleteConfirm({ isOpen: true, collabId: id });
  }

  async function handleDelete() {
    if (!deleteConfirm.collabId) return;

    try {
      const res = await fetch(`/api/admin/collaborations/${deleteConfirm.collabId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchCollaborations();
        toast.success("Collaboration deleted successfully!");
      } else {
        toast.error("Failed to delete collaboration");
      }
    } catch (error) {
      console.error("Error deleting collaboration:", error);
      toast.error("Failed to delete collaboration");
    }
  }

  function handleEdit(collab: Collaboration) {
    setEditingCollab(collab);
    setFormData({
      name: collab.name,
      description: collab.description,
      imageUrl: collab.imageUrl,
      isFeatured: collab.isFeatured || false,
    });
    setIsDialogOpen(true);
  }

  function resetForm() {
    setEditingCollab(null);
    setFormData({
      name: "",
      description: "",
      imageUrl: "",
      isFeatured: false,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Collaborations Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage partner organizations
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Collaboration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
            <DialogHeader>
              <DialogTitle className="text-gray-900 dark:text-white">
                {editingCollab ? "Edit Collaboration" : "Create New Collaboration"}
              </DialogTitle>
              <DialogDescription className="text-gray-600 dark:text-gray-400">
                Fill in the collaboration details
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-gray-900 dark:text-gray-100">Organization Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description" className="text-gray-900 dark:text-gray-100">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
                  required
                  rows={3}
                />
              </div>
              <ImageUpload
                label="Organization Logo"
                value={formData.imageUrl}
                onChange={(url) => setFormData({ ...formData, imageUrl: url })}
              />
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isFeatured"
                  checked={formData.isFeatured}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isFeatured: checked as boolean })
                  }
                />
                <label
                  htmlFor="isFeatured"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer text-gray-900 dark:text-gray-100"
                >
                  <Star className="h-4 w-4 inline mr-1 text-yellow-500" />
                  Feature on homepage
                </label>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                ℹ️ Newer collaborations will automatically appear first
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingCollab ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Logo</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : collaborations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  No collaborations found
                </TableCell>
              </TableRow>
            ) : (
              collaborations.map((collab) => (
                <TableRow key={collab._id}>
                  <TableCell>
                    {collab.imageUrl && (
                      <Image
                        src={collab.imageUrl}
                        alt={collab.name}
                        width={50}
                        height={50}
                        className="rounded"
                      />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{collab.name}</TableCell>
                  <TableCell className="max-w-md truncate">
                    {collab.description}
                  </TableCell>
                  <TableCell>
                    {collab.isFeatured ? (
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date((collab as any).createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(collab)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => confirmDelete(collab._id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmationModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, collabId: null })}
        onConfirm={handleDelete}
        title="Delete Collaboration"
        description="Are you sure you want to delete this collaboration? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
}
