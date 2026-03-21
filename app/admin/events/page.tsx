"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface Event {
  _id: string;
  title: string;
  slug: string;
  description: string;
  date: string;
  time?: string;
  location?: string;
  bannerUrl?: string;
  category?: string;
  organizer?: string;
  guest?: string;
  chiefGuest?: string;
  participants?: number;
  ticketInfo?: string;
  link?: string;
  hasCertificate?: boolean;
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    location: "",
    bannerUrl: "",
    category: "",
    organizer: "Green University Computer Club",
    chiefGuest: "",
    otherGuestsStructured: [] as { designation: string; name: string }[],
    participantsPresent: 0,
    participantsTotal: 0,
    ticketInfo: "",
    link: "",
    hasCertificate: false,
  });
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; eventId: string | null }>({ isOpen: false, eventId: null });

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    try {
      const res = await fetch("/api/admin/events");
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleImageUpload() {
    if (!uploadedImage) return;

    const formData = new FormData();
    formData.append("file", uploadedImage);

    try {
      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setFormData((prev) => ({ ...prev, bannerUrl: data.url }));
        setIsImageDialogOpen(false);
        setUploadedImage(null);
        toast.success("Image uploaded successfully!");
      } else {
        toast.error("Failed to upload image");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Failed to upload image");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const method = editingEvent ? "PUT" : "POST";
    const url = editingEvent
      ? `/api/admin/events/${editingEvent._id}`
      : "/api/admin/events";

    console.log("Submitting form data:", formData);
    console.log("Other guests structured:", formData.otherGuestsStructured);

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        fetchEvents();
        setIsDialogOpen(false);
        resetForm();
        toast.success(editingEvent ? "Event updated successfully!" : "Event created successfully!");
      } else {
        toast.error("Failed to save event");
      }
    } catch (error) {
      console.error("Error saving event:", error);
      toast.error("Failed to save event");
    }
  }

  function confirmDelete(id: string) {
    setDeleteConfirm({ isOpen: true, eventId: id });
  }

  async function handleDelete() {
    if (!deleteConfirm.eventId) return;

    try {
      const res = await fetch(`/api/admin/events/${deleteConfirm.eventId}`, { method: "DELETE" });
      if (res.ok) {
        fetchEvents();
        toast.success("Event deleted successfully!");
      } else {
        toast.error("Failed to delete event");
      }
    } catch (error) {
      console.error("Error deleting event:", error);
      toast.error("Failed to delete event");
    }
  }

  function handleEdit(event: Event) {
    setEditingEvent(event);

    setFormData({
      title: event.title,
      description: event.description,
      date: event.date.split("T")[0],
      time: event.time || "",
      location: event.location || "",
      bannerUrl: event.bannerUrl || "",
      category: event.category || "",
      organizer: event.organizer || "Green University Computer Club",
      chiefGuest: event.chiefGuest || "",
      otherGuestsStructured: (event as { otherGuestsStructured?: Array<{ name: string; designation: string }> }).otherGuestsStructured || [],
      participantsPresent: (event as { participantsPresent?: number }).participantsPresent || 0,
      participantsTotal: (event as { participantsTotal?: number }).participantsTotal || 0,
      ticketInfo: event.ticketInfo || "",
      link: event.link || "",
      hasCertificate: (event as { hasCertificate?: boolean }).hasCertificate ?? false,
    });
    setIsDialogOpen(true);
  }

  function resetForm() {
    setEditingEvent(null);
    setFormData({
      title: "",
      description: "",
      date: "",
      time: "",
      location: "",
      bannerUrl: "",
      category: "",
      organizer: "Green University Computer Club",
      chiefGuest: "",
      otherGuestsStructured: [],
      participantsPresent: 0,
      participantsTotal: 0,
      ticketInfo: "",
      link: "",
      hasCertificate: false,
    });
    setUploadedImage(null);
  }

  // Guest management functions
  function addGuest() {
    setFormData({
      ...formData,
      otherGuestsStructured: [...formData.otherGuestsStructured, { designation: "", name: "" }],
    });
  }

  function removeGuest(index: number) {
    setFormData({
      ...formData,
      otherGuestsStructured: formData.otherGuestsStructured.filter((_, i) => i !== index),
    });
  }

  function updateGuest(index: number, field: "designation" | "name", value: string) {
    const updated = [...formData.otherGuestsStructured];
    updated[index][field] = value;
    setFormData({ ...formData, otherGuestsStructured: updated });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Events Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage all GUCC events
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Event
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white dark:bg-gray-800 max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-gray-900 dark:text-white">
                {editingEvent ? "Edit Event" : "Create New Event"}
              </DialogTitle>
              <DialogDescription className="text-gray-600 dark:text-gray-400">
                Fill in the details for the event
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-medium text-gray-900 dark:text-white block">
                    Title *
                  </Label>
                  <Input
                    id="title"
                    placeholder="Event title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-sm font-medium text-gray-900 dark:text-white block">
                    Category *
                  </Label>
                  <Input
                    id="category"
                    placeholder="Workshop, Seminar, Contest, etc."
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    required
                    className="w-full"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Description *
                </Label>
                <Textarea
                  id="description"
                  placeholder="Detailed event description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  required
                  rows={4}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="organizer" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Organizer *
                </Label>
                <Input
                  id="organizer"
                  value={formData.organizer}
                  onChange={(e) =>
                    setFormData({ ...formData, organizer: e.target.value })
                  }
                  required
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date" className="text-sm font-medium text-gray-900 dark:text-white block">
                    Date *
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    required
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time" className="text-sm font-medium text-gray-900 dark:text-white block">
                    Time
                  </Label>
                  <Input
                    id="time"
                    placeholder="10:00 AM - 4:00 PM"
                    value={formData.time}
                    onChange={(e) =>
                      setFormData({ ...formData, time: e.target.value })
                    }
                    className="w-full"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Location
                </Label>
                <Input
                  id="location"
                  placeholder="Event venue"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="chiefGuest" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Chief Guest
                </Label>
                <Input
                  id="chiefGuest"
                  placeholder="Dr. John Doe, Professor, XYZ University"
                  value={formData.chiefGuest}
                  onChange={(e) =>
                    setFormData({ ...formData, chiefGuest: e.target.value })
                  }
                  className="w-full"
                />
              </div>

              {/* Other Guests - Dynamic Fields */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium text-gray-900 dark:text-white">
                    Other Guests
                  </Label>
                  <Button
                    type="button"
                    onClick={addGuest}
                    size="sm"
                    variant="outline"
                    className="text-xs"
                  >
                    + Add Guest
                  </Button>
                </div>

                {formData.otherGuestsStructured.map((guest, index) => (
                  <div key={index} className="p-4 border border-border rounded-lg space-y-3 bg-muted/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">Guest #{index + 1}</span>
                      <Button
                        type="button"
                        onClick={() => removeGuest(index)}
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                      >
                        ×
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Designation</Label>
                      <Input
                        placeholder="e.g., Guest of honour, Special Guest, Session Chair"
                        value={guest.designation}
                        onChange={(e) => updateGuest(index, "designation", e.target.value)}
                        className="w-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Name & Title</Label>
                      <Input
                        placeholder="e.g., Prof. Dr. Name, Title, Institution"
                        value={guest.name}
                        onChange={(e) => updateGuest(index, "name", e.target.value)}
                        className="w-full"
                      />
                    </div>
                  </div>
                ))}

                {formData.otherGuestsStructured.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4 border border-dashed rounded-lg">
                    No guests added yet. Click &ldquo;Add Guest&rdquo; to add guests.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="participantsPresent" className="text-sm font-medium text-gray-900 dark:text-white block">
                    Participants Present
                  </Label>
                  <Input
                    id="participantsPresent"
                    type="number"
                    placeholder="200"
                    value={formData.participantsPresent}
                    onChange={(e) =>
                      setFormData({ ...formData, participantsPresent: parseInt(e.target.value) || 0 })
                    }
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="participantsTotal" className="text-sm font-medium text-gray-900 dark:text-white block">
                    Total Seats
                  </Label>
                  <Input
                    id="participantsTotal"
                    type="number"
                    placeholder="250"
                    value={formData.participantsTotal}
                    onChange={(e) =>
                      setFormData({ ...formData, participantsTotal: parseInt(e.target.value) || 0 })
                    }
                    className="w-full"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ticketInfo" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Ticket Info
                </Label>
                <Input
                  id="ticketInfo"
                  placeholder="Free, Paid, Registration Required"
                  value={formData.ticketInfo}
                  onChange={(e) =>
                    setFormData({ ...formData, ticketInfo: e.target.value })
                  }
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bannerUrl" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Banner Image
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="bannerUrl"
                    placeholder="Image URL or upload below"
                    value={formData.bannerUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, bannerUrl: e.target.value })
                    }
                    className="flex-1"
                  />
                  <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
                    <DialogTrigger asChild>
                      <Button type="button" variant="outline">
                        Upload
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-white dark:bg-gray-800 sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle className="text-gray-900 dark:text-white">Upload Banner Image</DialogTitle>
                        <DialogDescription className="text-gray-600 dark:text-gray-400">
                          Select an image file to upload
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div className="space-y-2">
                          <Label htmlFor="imageFile" className="text-sm font-medium text-gray-900 dark:text-white block">
                            Choose Image
                          </Label>
                          <Input
                            id="imageFile"
                            type="file"
                            accept="image/*"
                            onChange={(e) => setUploadedImage(e.target.files?.[0] || null)}
                            className="w-full"
                          />
                        </div>
                        {uploadedImage && (
                          <p className="text-sm text-muted-foreground">
                            Selected: {uploadedImage.name}
                          </p>
                        )}
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setIsImageDialogOpen(false);
                              setUploadedImage(null);
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            onClick={handleImageUpload}
                            disabled={!uploadedImage}
                          >
                            Upload
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                {formData.bannerUrl && (
                  <p className="text-xs text-muted-foreground truncate">
                    Current: {formData.bannerUrl}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="link" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Facebook Post Link
                </Label>
                <Input
                  id="link"
                  type="url"
                  placeholder="https://facebook.com/..."
                  value={formData.link}
                  onChange={(e) =>
                    setFormData({ ...formData, link: e.target.value })
                  }
                  className="w-full"
                />
              </div>

              <div className="flex items-center gap-3 p-3 border border-border rounded-md bg-muted/30">
                <Checkbox
                  id="hasCertificate"
                  checked={formData.hasCertificate}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, hasCertificate: !!checked })
                  }
                />
                <Label htmlFor="hasCertificate" className="text-sm font-medium text-gray-900 dark:text-white cursor-pointer">
                  Has Certificate — participants can receive event certificates
                </Label>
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
                  {editingEvent ? "Update" : "Create"}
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
              <TableHead>Date</TableHead>
              <TableHead>Location</TableHead>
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
            ) : events.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No events found
                </TableCell>
              </TableRow>
            ) : (
              events.map((event) => (
                <TableRow key={event._id}>
                  <TableCell className="font-medium">{event.title}</TableCell>
                  <TableCell>
                    {new Date(event.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{event.location || "TBA"}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(event)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => confirmDelete(event._id)}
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
        onClose={() => setDeleteConfirm({ isOpen: false, eventId: null })}
        onConfirm={handleDelete}
        title="Delete Event"
        description="Are you sure you want to delete this event? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
}
