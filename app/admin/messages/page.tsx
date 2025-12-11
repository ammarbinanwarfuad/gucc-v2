"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Plus, Pencil, Trash2, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

interface Message {
  _id: string;
  title: string;
  content: string;
  authorName: string;
  authorRole: "chairperson" | "moderator";
  authorImageUrl?: string;
  priority: number;
  isActive: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; msgId: string | null }>({ isOpen: false, msgId: null });
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    authorName: "",
    authorRole: "chairperson" as "chairperson" | "moderator",
    authorImageUrl: "",
    priority: 0,
    isActive: true,
  });

  useEffect(() => {
    fetchMessages();
  }, []);

  async function fetchMessages() {
    try {
      const res = await fetch("/api/admin/messages");
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!formData.title.trim() || !formData.content.trim() || !formData.authorName.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    const method = editingMessage ? "PUT" : "POST";
    const url = editingMessage
      ? `/api/admin/messages/${editingMessage._id}`
      : "/api/admin/messages";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success("Message saved successfully!");
        fetchMessages();
        setIsDialogOpen(false);
        resetForm();
      } else {
        const data = await res.json();
        toast.error(`Error: ${data.error || "Failed to save message"}`);
      }
    } catch (error) {
      console.error("Error saving message:", error);
      toast.error("Failed to save message");
    }
  }

  function confirmDelete(id: string) {
    setDeleteConfirm({ isOpen: true, msgId: id });
  }

  async function handleDelete() {
    if (!deleteConfirm.msgId) return;

    try {
      const res = await fetch(`/api/admin/messages/${deleteConfirm.msgId}`, { method: "DELETE" });
      if (res.ok) {
        fetchMessages();
        toast.success("Message deleted successfully!");
      } else {
        toast.error("Failed to delete message");
      }
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Failed to delete message");
    }
  }

  function handleEdit(message: Message) {
    setEditingMessage(message);
    setFormData({
      title: message.title,
      content: message.content,
      authorName: message.authorName,
      authorRole: message.authorRole,
      authorImageUrl: message.authorImageUrl || "",
      priority: message.priority,
      isActive: message.isActive,
    });
    setIsDialogOpen(true);
  }

  function resetForm() {
    setEditingMessage(null);
    setFormData({
      title: "",
      content: "",
      authorName: "",
      authorRole: "chairperson",
      authorImageUrl: "",
      priority: 0,
      isActive: true,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Messages</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage messages from Chairperson and Moderators
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Message
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
            <DialogHeader>
              <DialogTitle className="text-gray-900 dark:text-white">
                {editingMessage ? "Edit Message" : "Create New Message"}
              </DialogTitle>
              <DialogDescription className="text-gray-600 dark:text-gray-400">
                Add a message that will appear on the home page
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title" className="text-gray-900 dark:text-gray-100">Designation</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g., Welcome Message"
                  className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
                  required
                />
              </div>
              <div>
                <Label htmlFor="content" className="text-gray-900 dark:text-gray-100">Message Content</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  required
                  rows={4}
                  placeholder="Write your message here..."
                  className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="authorName" className="text-gray-900 dark:text-gray-100">Author Name</Label>
                  <Input
                    id="authorName"
                    value={formData.authorName}
                    onChange={(e) =>
                      setFormData({ ...formData, authorName: e.target.value })
                    }
                    placeholder="e.g., Dr. John Doe"
                    className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="authorRole" className="text-gray-900 dark:text-gray-100">Author Role</Label>
                  <select
                    id="authorRole"
                    value={formData.authorRole}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        authorRole: e.target.value as "chairperson" | "moderator",
                      })
                    }
                    className="w-full p-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
                  >
                    <option value="chairperson">Chairperson</option>
                    <option value="moderator">Moderator</option>
                  </select>
                </div>
              </div>
              <ImageUpload
                label="Author Photo (Optional)"
                value={formData.authorImageUrl}
                onChange={(url) => setFormData({ ...formData, authorImageUrl: url })}
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="priority" className="text-gray-900 dark:text-gray-100">Priority (higher shows first)</Label>
                  <Input
                    id="priority"
                    type="number"
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: parseInt(e.target.value) })
                    }
                    className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                    className="w-4 h-4"
                  />
                  <Label htmlFor="isActive" className="cursor-pointer text-gray-900 dark:text-gray-100">
                    Active (show on dashboard)
                  </Label>
                </div>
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
                  {editingMessage ? "Update" : "Create"}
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
              <TableHead>Photo</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : messages.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  No messages found. Create your first message!
                </TableCell>
              </TableRow>
            ) : (
              messages.map((message) => (
                <TableRow key={message._id}>
                  <TableCell>
                    {message.authorImageUrl ? (
                      <Image
                        src={message.authorImageUrl}
                        alt={message.authorName}
                        width={40}
                        height={40}
                        className="rounded-full"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <MessageSquare className="h-5 w-5 text-gray-500" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{message.title}</TableCell>
                  <TableCell>{message.authorName}</TableCell>
                  <TableCell>
                    <Badge variant={message.authorRole === "chairperson" ? "default" : "secondary"}>
                      {message.authorRole}
                    </Badge>
                  </TableCell>
                  <TableCell>{message.priority}</TableCell>
                  <TableCell>
                    <Badge variant={message.isActive ? "default" : "outline"}>
                      {message.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(message)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => confirmDelete(message._id)}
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
        onClose={() => setDeleteConfirm({ isOpen: false, msgId: null })}
        onConfirm={handleDelete}
        title="Delete Message"
        description="Are you sure you want to delete this message? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
}
