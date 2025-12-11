"use client";

import { useState, useEffect } from "react";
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
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react";

interface FormLink {
  _id: string;
  title: string;
  slug: string;
  url: string;
}

export default function AdminFormsPage() {
  const [forms, setForms] = useState<FormLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingForm, setEditingForm] = useState<FormLink | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; formId: string | null }>({ isOpen: false, formId: null });
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    url: "",
  });

  useEffect(() => {
    fetchForms();
  }, []);

  async function fetchForms() {
    try {
      const res = await fetch("/api/admin/forms");
      if (res.ok) {
        const data = await res.json();
        setForms(data);
      }
    } catch (error) {
      console.error("Error fetching forms:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const method = editingForm ? "PUT" : "POST";
    const url = editingForm
      ? `/api/admin/forms/${editingForm._id}`
      : "/api/admin/forms";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        fetchForms();
        setIsDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error("Error saving form:", error);
    }
  }

  function confirmDelete(id: string) {
    setDeleteConfirm({ isOpen: true, formId: id });
  }

  async function handleDelete() {
    if (!deleteConfirm.formId) return;

    try {
      const res = await fetch(`/api/admin/forms/${deleteConfirm.formId}`, { method: "DELETE" });
      if (res.ok) {
        fetchForms();
        toast.success("Form deleted successfully!");
      } else {
        toast.error("Failed to delete form");
      }
    } catch (error) {
      console.error("Error deleting form:", error);
      toast.error("Failed to delete form");
    }
  }

  function handleEdit(form: FormLink) {
    setEditingForm(form);
    setFormData({
      title: form.title,
      slug: form.slug,
      url: form.url,
    });
    setIsDialogOpen(true);
  }

  function resetForm() {
    setEditingForm(null);
    setFormData({
      title: "",
      slug: "",
      url: "",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Forms Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage form links and submissions
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Form Link
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white dark:bg-gray-800 sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-gray-900 dark:text-white">
                {editingForm ? "Edit Form Link" : "Create New Form Link"}
              </DialogTitle>
              <DialogDescription className="text-gray-600 dark:text-gray-400">
                Add a link to a Google Form or other form service
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Form Title
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => {
                    const newTitle = e.target.value;
                    const autoSlug = newTitle
                      .toLowerCase()
                      .replace(/\s+/g, "-")
                      .replace(/[^\w-]+/g, "");
                    setFormData({ 
                      ...formData, 
                      title: newTitle,
                      slug: editingForm ? formData.slug : autoSlug
                    });
                  }}
                  placeholder="e.g., Membership Form 2025"
                  required
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug" className="text-sm font-medium text-gray-900 dark:text-white block">
                  URL Slug
                </Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value })
                  }
                  placeholder="alumni-survey-form"
                  required
                  className="w-full font-mono text-sm"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Your form will be accessible at: <span className="font-mono">/forms/{formData.slug || "your-slug"}</span>
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="url" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Form URL
                </Label>
                <Input
                  id="url"
                  type="url"
                  value={formData.url}
                  onChange={(e) =>
                    setFormData({ ...formData, url: e.target.value })
                  }
                  placeholder="https://forms.google.com/..."
                  required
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
                <Button type="submit">
                  {editingForm ? "Update" : "Create"}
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
              <TableHead>Title</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Target URL</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : forms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No forms found
                </TableCell>
              </TableRow>
            ) : (
              forms.map((form) => (
                <TableRow key={form._id}>
                  <TableCell className="font-medium">{form.title}</TableCell>
                  <TableCell>
                    <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                      /forms/{form.slug}
                    </code>
                  </TableCell>
                  <TableCell>
                    <a
                      href={form.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      {form.url.substring(0, 40)}...
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(form)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => confirmDelete(form._id)}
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
        onClose={() => setDeleteConfirm({ isOpen: false, formId: null })}
        onConfirm={handleDelete}
        title="Delete Form Link"
        description="Are you sure you want to delete this form link? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
}
