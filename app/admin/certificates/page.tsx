/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Award, ExternalLink, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";

interface CertificateConfig {
    _id: string;
    eventSlug: string;
    eventTitle: string;
    templateUrl: string;
    eventDate: string;
    organization: string;
    isActive: boolean;
    participantCount?: number;
}

interface ExecutiveCertConfig {
    _id?: string;
    templateUrl: string;
    certificateText: string;
    isActive: boolean;
}

export default function AdminCertificatesPage() {
    const [configs, setConfigs] = useState<CertificateConfig[]>([]);
    const [execConfig, setExecConfig] = useState<ExecutiveCertConfig | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; slug: string | null }>({
        isOpen: false,
        slug: null,
    });
    const [isUploading, setIsUploading] = useState(false);
    const execFileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        setIsLoading(true);
        try {
            const [certsRes, execRes] = await Promise.all([
                fetch("/api/admin/certificates"),
                fetch("/api/admin/certificates/executive-config"),
            ]);
            if (certsRes.ok) {
                const data = await certsRes.json();
                setConfigs(data);
            }
            if (execRes.ok) {
                const data = await execRes.json();
                setExecConfig(data);
            }
        } catch (error) {
            console.error("Error fetching certificates data:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleDelete() {
        if (!deleteConfirm.slug) return;
        try {
            const res = await fetch(`/api/admin/certificates/${deleteConfirm.slug}`, {
                method: "DELETE",
            });
            if (res.ok) {
                toast.success("Certificate configuration deleted");
                fetchData();
            } else {
                toast.error("Failed to delete");
            }
        } catch {
            toast.error("Failed to delete");
        } finally {
            setDeleteConfirm({ isOpen: false, slug: null });
        }
    }

    async function handleExecTemplateUpload(file: File) {
        setIsUploading(true);
        try {
            const fd = new FormData();
            fd.append("file", file);
            const res = await fetch("/api/admin/certificates/executive-config/upload-template", {
                method: "POST",
                body: fd,
            });
            if (res.ok) {
                const data = await res.json();
                setExecConfig((prev) => prev ? { ...prev, templateUrl: data.templateUrl } : prev);
                toast.success("Executive template uploaded");
            } else {
                toast.error("Upload failed");
            }
        } catch {
            toast.error("Upload failed");
        } finally {
            setIsUploading(false);
            if (execFileInputRef.current) execFileInputRef.current.value = "";
        }
    }

    async function toggleExecActive() {
        if (!execConfig) return;
        try {
            const res = await fetch("/api/admin/certificates/executive-config", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isActive: !execConfig.isActive }),
            });
            if (res.ok) {
                setExecConfig((prev) => prev ? { ...prev, isActive: !prev.isActive } : prev);
                toast.success("Updated");
            } else {
                toast.error("Failed to update");
            }
        } catch {
            toast.error("Failed to update");
        }
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Certificates</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                        Manage event and executive certificate configurations
                    </p>
                </div>
                <Link href="/admin/certificates/new">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        New Event Certificate
                    </Button>
                </Link>
            </div>

            {/* Event Certificates Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Award className="h-5 w-5" />
                        Event Certificates
                    </CardTitle>
                    <CardDescription>
                        Per-event certificate configurations with participant management
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Event</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Participants</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8">
                                        Loading...
                                    </TableCell>
                                </TableRow>
                            ) : configs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        No event certificates configured yet.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                configs.map((cfg) => (
                                    <TableRow key={cfg._id}>
                                        <TableCell>
                                            <div>
                                                <p className="font-medium">{cfg.eventTitle}</p>
                                                <p className="text-xs text-muted-foreground">{cfg.eventSlug}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {cfg.eventDate ? new Date(cfg.eventDate).toLocaleDateString() : "—"}
                                        </TableCell>
                                        <TableCell>{cfg.participantCount ?? "—"}</TableCell>
                                        <TableCell>
                                            <Badge variant={cfg.isActive ? "default" : "secondary"}>
                                                {cfg.isActive ? "Active" : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right space-x-1">
                                            <Link href={`/admin/certificates/${cfg.eventSlug}`}>
                                                <Button variant="ghost" size="sm" title="Manage">
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <Link href={`/certificates/${cfg.eventSlug}`} target="_blank">
                                                <Button variant="ghost" size="sm" title="View public page">
                                                    <ExternalLink className="h-4 w-4" />
                                                </Button>
                                            </Link>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setDeleteConfirm({ isOpen: true, slug: cfg.eventSlug })}
                                                title="Delete"
                                            >
                                                <Trash2 className="h-4 w-4 text-red-600" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Executive Certificates Section */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Award className="h-5 w-5" />
                        Executive Certificates
                    </CardTitle>
                    <CardDescription>
                        Single shared template for all executive members. Uses [NAME], [POSITION], [WING], [YEAR] placeholders.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {execConfig && (
                        <div className="flex items-center gap-2">
                            <Badge variant={execConfig.isActive ? "default" : "secondary"}>
                                {execConfig.isActive ? "Active" : "Inactive"}
                            </Badge>
                            <Button variant="outline" size="sm" onClick={toggleExecActive}>
                                {execConfig.isActive ? "Deactivate" : "Activate"}
                            </Button>
                        </div>
                    )}

                    {execConfig?.templateUrl ? (
                        <div className="flex items-center gap-3">
                            <div className="border rounded-md overflow-hidden w-32 h-20 flex-shrink-0">
                                <img
                                    src={execConfig.templateUrl}
                                    alt="Executive cert template"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="text-sm">
                                <p className="font-medium">Template uploaded</p>
                                <a
                                    href={execConfig.templateUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-blue-500 underline"
                                >
                                    View template
                                </a>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">No template uploaded yet.</p>
                    )}

                    <div className="flex items-center gap-2">
                        <input
                            ref={execFileInputRef}
                            type="file"
                            accept=".svg"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleExecTemplateUpload(file);
                            }}
                        />
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => execFileInputRef.current?.click()}
                            disabled={isUploading}
                        >
                            <Upload className="h-4 w-4 mr-2" />
                            {isUploading ? "Uploading..." : "Upload Template"}
                        </Button>
                    </div>

                    {execConfig && (
                        <div className="mt-2">
                            <p className="text-sm font-medium mb-1">Certificate text (editable on save):</p>
                            <textarea
                                className="w-full text-sm border rounded-md p-2 bg-muted/30 resize-y"
                                rows={4}
                                defaultValue={execConfig.certificateText}
                                onBlur={async (e) => {
                                    try {
                                        const res = await fetch("/api/admin/certificates/executive-config", {
                                            method: "PUT",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ certificateText: e.target.value }),
                                        });
                                        if (res.ok) {
                                            toast.success("Certificate text updated");
                                        } else {
                                            const err = await res.json().catch(() => ({}));
                                            toast.error(err.error || `Save failed (${res.status})`);
                                        }
                                    } catch {
                                        toast.error("Failed to save text");
                                    }
                                }}
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                                Use [NAME], [POSITION], [WING], [YEAR] as placeholders. Click outside to save.
                            </p>
                        </div>
                    )}

                    <Link href="/certificates/executives">
                        <Button variant="outline" size="sm">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View public executive certificates
                        </Button>
                    </Link>
                </CardContent>
            </Card>

            <ConfirmationModal
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, slug: null })}
                onConfirm={handleDelete}
                title="Delete Certificate Configuration"
                description="This will remove the certificate configuration and all participant data for this event. This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                variant="destructive"
            />
        </div>
    );
}
