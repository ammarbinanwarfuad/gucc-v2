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
import { Plus, Pencil, Trash2 } from "lucide-react";

interface Contest {
  _id: string;
  title: string;
  slug: string;
  timestamp: string;
  type: string;
  teams: Array<{ name: string; members: string[]; rank?: number }>;
}

export default function AdminContestsPage() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContest, setEditingContest] = useState<Contest | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; contestId: string | null }>({ isOpen: false, contestId: null });
  const [formData, setFormData] = useState({
    title: "",
    type: "",
    contestType: "",
    timestamp: "",
    teams: "",
    bestRank: "",
  });

  useEffect(() => {
    fetchContests();
  }, []);

  async function fetchContests() {
    try {
      const res = await fetch("/api/admin/contests");
      if (res.ok) {
        const data = await res.json();
        setContests(data);
      }
    } catch (error) {
      console.error("Error fetching contests:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const method = editingContest ? "PUT" : "POST";
    const url = editingContest
      ? `/api/admin/contests/${editingContest._id}`
      : "/api/admin/contests";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        fetchContests();
        setIsDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error("Error saving contest:", error);
    }
  }

  function confirmDelete(id: string) {
    setDeleteConfirm({ isOpen: true, contestId: id });
  }

  async function handleDelete() {
    if (!deleteConfirm.contestId) return;

    try {
      const res = await fetch(`/api/admin/contests/${deleteConfirm.contestId}`, { method: "DELETE" });
      if (res.ok) {
        fetchContests();
        toast.success("Contest deleted successfully!");
      } else {
        toast.error("Failed to delete contest");
      }
    } catch (error) {
      console.error("Error deleting contest:", error);
      toast.error("Failed to delete contest");
    }
  }

  function handleEdit(contest: Contest) {
    setEditingContest(contest);
    setFormData({
      title: contest.title,
      type: contest.type,
      contestType: (contest as Contest & { contestType?: string }).contestType || "",
      timestamp: contest.timestamp.split("T")[0],
      teams: contest.teams && contest.teams.length > 0 ? contest.teams.map(t => t.name).join(", ") : "",
      bestRank: contest.teams?.length > 0 && contest.teams[0].rank ? contest.teams[0].rank.toString() : "",
    });
    setIsDialogOpen(true);
  }

  function resetForm() {
    setEditingContest(null);
    setFormData({
      title: "",
      type: "",
      contestType: "",
      timestamp: "",
      teams: "",
      bestRank: "",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Contests Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage programming contests
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Contest
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white dark:bg-gray-800 sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-gray-900 dark:text-white">
                {editingContest ? "Edit Contest" : "Create New Contest"}
              </DialogTitle>
              <DialogDescription className="text-gray-600 dark:text-gray-400">
                Fill in the contest details
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="timestamp" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Date
                </Label>
                <Input
                  id="timestamp"
                  type="date"
                  value={formData.timestamp}
                  onChange={(e) =>
                    setFormData({ ...formData, timestamp: e.target.value })
                  }
                  required
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Contest
                </Label>
                <Input
                  id="type"
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  placeholder="IUPC, ICPC, Hackathon, etc."
                  required
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contestType" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Contest Type
                </Label>
                <Input
                  id="contestType"
                  value={formData.contestType}
                  onChange={(e) =>
                    setFormData({ ...formData, contestType: e.target.value })
                  }
                  placeholder="e.g., Regional, National, International"
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="teams" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Teams
                </Label>
                <Input
                  id="teams"
                  value={formData.teams}
                  onChange={(e) =>
                    setFormData({ ...formData, teams: e.target.value })
                  }
                  placeholder="Team names (comma separated)"
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bestRank" className="text-sm font-medium text-gray-900 dark:text-white block">
                  Best Rank
                </Label>
                <Input
                  id="bestRank"
                  type="number"
                  value={formData.bestRank}
                  onChange={(e) =>
                    setFormData({ ...formData, bestRank: e.target.value })
                  }
                  placeholder="e.g., 1, 2, 3"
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
                  {editingContest ? "Update" : "Create"}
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
              <TableHead>Type</TableHead>
              <TableHead>Date</TableHead>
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
            ) : contests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No contests found
                </TableCell>
              </TableRow>
            ) : (
              contests.map((contest) => (
                <TableRow key={contest._id}>
                  <TableCell className="font-medium">{contest.title}</TableCell>
                  <TableCell>{contest.type}</TableCell>
                  <TableCell>
                    {new Date(contest.timestamp).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(contest)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => confirmDelete(contest._id)}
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
        onClose={() => setDeleteConfirm({ isOpen: false, contestId: null })}
        onConfirm={handleDelete}
        title="Delete Contest"
        description="Are you sure you want to delete this contest? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
}
