"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { Input } from "@/components/ui/input";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, Check, Download, Trash2, Search } from "lucide-react";
import Image from "next/image";

interface MediaItem {
  _id: string;
  url: string;
  name: string;
  uploadedBy?: string;
  createdAt: string;
}

export default function AdminMediaPage() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; mediaId: string | null }>({ isOpen: false, mediaId: null });

  useEffect(() => {
    fetchMedia();
  }, []);

  async function fetchMedia() {
    try {
      console.log("Fetching media from API...");
      const res = await fetch("/api/admin/media");
      console.log("Media API response status:", res.status);
      
      if (res.ok) {
        const data = await res.json();
        console.log("Media data received:", data);
        console.log("Number of media items:", data.length);
        setMediaItems(data);
      } else {
        console.error("Failed to fetch media:", res.status, res.statusText);
        toast.error("Failed to load media");
      }
    } catch (error) {
      console.error("Error fetching media:", error);
      toast.error("Error loading media");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleUpload() {
    // Refresh the media list to show the newly uploaded file
    fetchMedia();
  }

  async function copyToClipboard(url: string, index: number) {
    await navigator.clipboard.writeText(url);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  }

  function confirmDelete(id: string) {
    setDeleteConfirm({ isOpen: true, mediaId: id });
  }

  async function handleDelete() {
    if (!deleteConfirm.mediaId) return;

    try {
      const res = await fetch(`/api/admin/media/${deleteConfirm.mediaId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchMedia();
        toast.success("Media deleted successfully!");
      } else {
        toast.error("Failed to delete media");
      }
    } catch (error) {
      console.error("Error deleting media:", error);
      toast.error("Failed to delete media");
    }
  }

  function handleDownload(url: string) {
    window.open(url, "_blank");
  }

  const filteredItems = mediaItems.filter((item) =>
    item.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Media Library</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage your uploaded images, videos, and files
        </p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload New Media</CardTitle>
        </CardHeader>
        <CardContent>
          <ImageUpload
            label="Upload to Cloudinary or paste URL"
            value=""
            onChange={handleUpload}
          />
        </CardContent>
      </Card>

      {/* Search and Filter */}
      {mediaItems.length > 0 && (
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search media..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="text-sm text-gray-500">
            {filteredItems.length} {filteredItems.length === 1 ? "item" : "items"} found
          </div>
        </div>
      )}

      {/* Media Grid */}
      {isLoading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">Loading media...</p>
          </CardContent>
        </Card>
      ) : filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {filteredItems.map((item, index) => (
            <Card key={item._id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative w-full h-48 bg-gray-100 dark:bg-gray-800">
                <Image
                  src={item.url}
                  alt={item.name || "Media"}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <CardContent className="p-4 space-y-3">
                <div className="space-y-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(item.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <p className="text-xs text-gray-400 truncate" title={item.url}>
                    {item.name}
                  </p>
                  {item.uploadedBy && (
                    <p className="text-xs text-gray-400">
                      By: {item.uploadedBy}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => copyToClipboard(item.url, index)}
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check className="h-3 w-3 mr-1" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(item.url)}
                    title="View/Download"
                  >
                    <Download className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => confirmDelete(item._id)}
                    title="Remove from library"
                  >
                    <Trash2 className="h-3 w-3 text-red-600" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : mediaItems.length > 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">No media found matching &ldquo;{searchQuery}&rdquo;</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">No media uploaded yet. Upload your first image above!</p>
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Media Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <p>✅ Upload files or paste image URLs directly</p>
          <p>✅ All Cloudinary uploads are automatically optimized</p>
          <p>✅ All uploads from any admin page appear here</p>
          <p>✅ Click &ldquo;Copy&rdquo; to get the URL for use in your content</p>
          <p>
            📚 Cloudinary Docs:{" "}
            <a
              href="https://cloudinary.com/documentation"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Learn More
            </a>
          </p>
        </CardContent>
      </Card>

      <ConfirmationModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, mediaId: null })}
        onConfirm={handleDelete}
        title="Delete Media"
        description="Are you sure you want to remove this media item from the library? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
}
