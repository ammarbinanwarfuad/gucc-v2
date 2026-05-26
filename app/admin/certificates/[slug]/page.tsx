/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { toast } from "sonner";
import { ArrowLeft, Pencil, Plus, Trash2, Upload, AlignLeft, AlignCenter, AlignRight, AlignJustify, Minus } from "lucide-react";
import { CertificateTemplate, TextLayout } from "@/app/certificates/[slug]/components/certificate-template";

interface Participant {
    _id: string;
    teamName: string;
    university: string;
    members: Array<{ fullName: string; email: string; gender: string }>;
}

const DEFAULT_LAYOUT: TextLayout = {
    nameTop: 43, nameLeft: 50, nameFontSize: 4, nameWidth: 80, nameAlign: "center",
    bodyTop: 53, bodyLeft: 50, bodyFontSize: 2, bodyWidth: 85, bodyAlign: "center",
    qrBottom: 4, qrRight: 4, qrSize: 9,
};

interface CertConfig {
    _id: string;
    eventSlug: string;
    eventTitle: string;
    templateUrl: string;
    eventDate: string;
    organization: string;
    isActive: boolean;
    certificateText: string;
    textLayout?: {
        nameTop?: number; nameLeft?: number; nameFontSize?: number;
        nameWidth?: number; nameAlign?: string;
        bodyTop?: number; bodyLeft?: number; bodyFontSize?: number;
        bodyWidth?: number; bodyAlign?: string;
        qrBottom?: number; qrRight?: number; qrSize?: number;
    };
}

const emptyMember = { fullName: "", email: "", gender: "their" };

export default function CertificateDetailPage() {
    const params = useParams<{ slug: string }>();
    const router = useRouter();
    const slug = params.slug;

    const [config, setConfig] = useState<CertConfig | null>(null);
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [layout, setLayout] = useState<TextLayout>(DEFAULT_LAYOUT);
    const [isSavingLayout, setIsSavingLayout] = useState(false);
    const [previewVerifyUrl, setPreviewVerifyUrl] = useState('');

    useEffect(() => {
        setPreviewVerifyUrl(`${window.location.origin}/certificates/${slug}/verify?id=preview&email=sample%40example.com`);
    }, [slug]);

    const [isParticipantDialogOpen, setIsParticipantDialogOpen] = useState(false);
    const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);
    const [participantForm, setParticipantForm] = useState<{
        teamName: string;
        university: string;
        members: Array<{ fullName: string; email: string; gender: string }>;
    }>({ teamName: "", university: "", members: [{ ...emptyMember }] });
    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; id: string | null }>({
        isOpen: false, id: null,
    });

    const [isUploading, setIsUploading] = useState(false);
    const templateInputRef = useRef<HTMLInputElement>(null);
    const [isBulkUploading, setIsBulkUploading] = useState(false);
    const bulkFileInputRef = useRef<HTMLInputElement>(null);

    const fetchParticipants = useCallback(async () => {
        const res = await fetch(`/api/admin/certificates/${slug}/participants`);
        if (res.ok) {
            const data = await res.json();
            setParticipants(data.participants ?? data);
        }
    }, [slug]);

    useEffect(() => {
        async function load() {
            setIsLoading(true);
            try {
                const cfgRes = await fetch(`/api/admin/certificates/${slug}`);
                if (cfgRes.ok) {
                    const data = await cfgRes.json();
                    setConfig(data);
                    if (data.textLayout) {
                        setLayout({ ...DEFAULT_LAYOUT, ...data.textLayout });
                    }
                }
                await fetchParticipants();
            } finally {
                setIsLoading(false);
            }
        }
        load();
    }, [slug, fetchParticipants]);

    async function handleTemplateUpload(file: File) {
        setIsUploading(true);
        try {
            const fd = new FormData();
            fd.append("file", file);
            const res = await fetch(`/api/admin/certificates/${slug}/upload-template`, {
                method: "POST", body: fd,
            });
            if (res.ok) {
                const data = await res.json();
                setConfig((prev) => prev ? { ...prev, templateUrl: data.templateUrl } : prev);
                toast.success("Template uploaded");
            } else {
                toast.error("Upload failed");
            }
        } catch {
            toast.error("Upload failed");
        } finally {
            setIsUploading(false);
            if (templateInputRef.current) templateInputRef.current.value = "";
        }
    }

    async function handleToggleActive() {
        if (!config) return;
        const res = await fetch(`/api/admin/certificates/${slug}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isActive: !config.isActive }),
        });
        if (res.ok) {
            setConfig((prev) => prev ? { ...prev, isActive: !prev.isActive } : prev);
            toast.success("Updated");
        } else {
            toast.error("Failed to update");
        }
    }

    async function handleParticipantSubmit(e: React.FormEvent) {
        e.preventDefault();
        const method = editingParticipant ? "PUT" : "POST";
        const url = editingParticipant
            ? `/api/admin/certificates/${slug}/participants/${editingParticipant._id}`
            : `/api/admin/certificates/${slug}/participants`;
        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(participantForm),
            });
            if (res.ok) {
                toast.success(editingParticipant ? "Participant updated" : "Participant added");
                setIsParticipantDialogOpen(false);
                resetParticipantForm();
                fetchParticipants();
            } else {
                const err = await res.json();
                toast.error(err.error || "Failed to save participant");
            }
        } catch {
            toast.error("Failed to save participant");
        }
    }

    function handleEditParticipant(p: Participant) {
        setEditingParticipant(p);
        setParticipantForm({
            teamName: p.teamName,
            university: p.university,
            members: p.members.map((m) => ({ ...m })),
        });
        setIsParticipantDialogOpen(true);
    }

    function resetParticipantForm() {
        setEditingParticipant(null);
        setParticipantForm({ teamName: "", university: "", members: [{ ...emptyMember }] });
    }

    async function handleDeleteParticipant() {
        if (!deleteConfirm.id) return;
        try {
            const res = await fetch(
                `/api/admin/certificates/${slug}/participants/${deleteConfirm.id}`,
                { method: "DELETE" }
            );
            if (res.ok) {
                toast.success("Participant removed");
                fetchParticipants();
            } else {
                toast.error("Failed to delete");
            }
        } catch {
            toast.error("Failed to delete");
        } finally {
            setDeleteConfirm({ isOpen: false, id: null });
        }
    }

    async function handleSaveLayout() {
        setIsSavingLayout(true);
        try {
            const res = await fetch(`/api/admin/certificates/${slug}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ textLayout: layout }),
            });
            if (res.ok) {
                toast.success("Layout saved");
            } else {
                toast.error("Failed to save layout");
            }
        } catch {
            toast.error("Failed to save layout");
        } finally {
            setIsSavingLayout(false);
        }
    }

    async function handleBulkUpload(file: File) {
        setIsBulkUploading(true);
        try {
            const isCSV = file.name.toLowerCase().endsWith(".csv");
            const res = await fetch(`/api/admin/certificates/${slug}/participants/bulk`, {
                method: "POST",
                headers: { "Content-Type": isCSV ? "text/csv" : "application/json" },
                body: await file.text(),
            });
            if (res.ok) {
                const data = await res.json();
                toast.success(`Bulk upload: ${data.inserted} inserted, ${data.skipped} skipped`);
                fetchParticipants();
            } else {
                const err = await res.json();
                toast.error(err.error || "Bulk upload failed");
            }
        } catch {
            toast.error("Bulk upload failed");
        } finally {
            setIsBulkUploading(false);
            if (bulkFileInputRef.current) bulkFileInputRef.current.value = "";
        }
    }

    if (isLoading) return <div className="p-8 text-center">Loading...</div>;

    if (!config) {
        return (
            <div className="p-8 text-center">
                <p className="text-muted-foreground mb-4">Certificate configuration not found.</p>
                <Button variant="outline" onClick={() => router.push("/admin/certificates")}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Certificates
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => router.push("/admin/certificates")}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">{config.eventTitle}</h1>
                    <p className="text-sm text-muted-foreground">{config.eventSlug}</p>
                </div>
                <Badge variant={config.isActive ? "default" : "secondary"} className="ml-auto">
                    {config.isActive ? "Active" : "Inactive"}
                </Badge>
            </div>

            {/* Certificate Configuration */}
            <Card>
                <CardHeader>
                    <CardTitle>Certificate Configuration</CardTitle>
                    <CardDescription>Template and event details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                        <Checkbox
                            checked={config.isActive}
                            onCheckedChange={handleToggleActive}
                            id="active-switch"
                        />
                        <Label htmlFor="active-switch">Certificate active (visible to public)</Label>
                    </div>

                    {config.templateUrl ? (
                        <div className="flex items-center gap-4">
                            <div className="border rounded-md overflow-hidden w-40 h-28 flex-shrink-0 bg-gray-50">
                                <img src={config.templateUrl} alt="Certificate template"
                                    className="w-full h-full object-contain" />
                            </div>
                            <div className="text-sm">
                                <p className="font-medium">Template uploaded</p>
                                <a href={config.templateUrl} target="_blank" rel="noopener noreferrer"
                                    className="text-xs text-blue-500 underline">
                                    View template
                                </a>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">No template uploaded yet.</p>
                    )}

                    <div className="flex items-center gap-2">
                        <input ref={templateInputRef} type="file" accept=".svg" className="hidden"
                            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleTemplateUpload(f); }} />
                        <Button variant="outline" size="sm"
                            onClick={() => templateInputRef.current?.click()} disabled={isUploading}>
                            <Upload className="h-4 w-4 mr-2" />
                            {isUploading ? "Uploading..." : "Upload Template"}
                        </Button>
                    </div>

                    <div className="mt-2">
                        <p className="text-sm font-medium mb-1">Certificate text (editable on save):</p>
                        <textarea
                            className="w-full text-sm border rounded-md p-2 bg-muted/30 resize-y"
                            rows={4}
                            key={config._id}
                            defaultValue={config.certificateText ?? ""}
                            onBlur={async (e) => {
                                try {
                                    const res = await fetch(`/api/admin/certificates/${slug}`, {
                                        method: "PUT",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ certificateText: e.target.value }),
                                    });
                                    if (res.ok) {
                                        setConfig(prev => prev ? { ...prev, certificateText: e.target.value } : prev);
                                        toast.success("Certificate text updated");
                                    } else {
                                        toast.error("Failed to save text");
                                    }
                                } catch {
                                    toast.error("Failed to save text");
                                }
                            }}
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                            Use [NAME], [TEAM], [UNIVERSITY], [GENDER], [EVENT], [DATE], [ORG] as placeholders. Click outside to save.
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Certificate Preview */}
            {config.templateUrl && (
                <Card>
                    <CardHeader>
                        <CardTitle>Certificate Preview</CardTitle>
                        <CardDescription>Real-time preview — adjust position, font size, and alignment</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col xl:flex-row gap-6">
                            {/* Live preview */}
                            <div className="flex-1 min-w-0 bg-gray-100 dark:bg-gray-800 rounded-lg p-3 overflow-x-auto">
                                <div style={{ minWidth: "300px" }}>
                                    <CertificateTemplate
                                        name="Sample Participant Name"
                                        teamName="Sample Team"
                                        university="Sample University"
                                        gender="their"
                                        templateUrl={config.templateUrl}
                                        eventTitle={config.eventTitle}
                                        eventDate={config.eventDate}
                                        organization={config.organization}
                                        certificateText={config.certificateText || "Sample body text will appear here once you enter a certificate text above."}
                                        layout={layout}
                                        verifyUrl={previewVerifyUrl}
                                    />
                                </div>
                            </div>

                            {/* Controls */}
                            <div className="xl:w-72 shrink-0 space-y-4">
                                {/* Name block controls */}
                                <div className="p-3 border rounded-lg space-y-3 bg-muted/30">
                                    <p className="text-sm font-semibold">Name Block</p>
                                    <div className="space-y-0.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Top</span><span>{layout.nameTop}%</span>
                                        </div>
                                        <input type="range" min={0} max={100} step={0.5} value={layout.nameTop}
                                            onChange={(e) => setLayout((l) => ({ ...l, nameTop: +e.target.value }))}
                                            className="w-full accent-green-600" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Horizontal</span><span>{layout.nameLeft}%</span>
                                        </div>
                                        <input type="range" min={0} max={100} step={0.5} value={layout.nameLeft}
                                            onChange={(e) => setLayout((l) => ({ ...l, nameLeft: +e.target.value }))}
                                            className="w-full accent-green-600" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Width</span><span>{layout.nameWidth}%</span>
                                        </div>
                                        <input type="range" min={10} max={100} step={1} value={layout.nameWidth}
                                            onChange={(e) => setLayout((l) => ({ ...l, nameWidth: +e.target.value }))}
                                            className="w-full accent-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Font Size</p>
                                        <div className="flex items-center gap-2">
                                            <Button variant="outline" size="sm" type="button" className="h-7 w-7 p-0"
                                                onClick={() => setLayout((l) => ({ ...l, nameFontSize: Math.max(0.5, +(l.nameFontSize - 0.5).toFixed(1)) }))}>
                                                <Minus className="h-3 w-3" />
                                            </Button>
                                            <span className="text-sm font-mono min-w-[4.5rem] text-center">{layout.nameFontSize} cqw</span>
                                            <Button variant="outline" size="sm" type="button" className="h-7 w-7 p-0"
                                                onClick={() => setLayout((l) => ({ ...l, nameFontSize: Math.min(15, +(l.nameFontSize + 0.5).toFixed(1)) }))}>
                                                <Plus className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Alignment</p>
                                        <div className="flex gap-1">
                                            {(["left", "center", "right", "justify"] as const).map((align) => {
                                                const icons = { left: AlignLeft, center: AlignCenter, right: AlignRight, justify: AlignJustify };
                                                const Icon = icons[align];
                                                return (
                                                    <Button key={align} variant={layout.nameAlign === align ? "default" : "outline"}
                                                        size="sm" type="button" className="h-7 w-7 p-0"
                                                        onClick={() => setLayout((l) => ({ ...l, nameAlign: align }))}>
                                                        <Icon className="h-3 w-3" />
                                                    </Button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Body block controls */}
                                <div className="p-3 border rounded-lg space-y-3 bg-muted/30">
                                    <p className="text-sm font-semibold">Body Text Block</p>
                                    <div className="space-y-0.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Top</span><span>{layout.bodyTop}%</span>
                                        </div>
                                        <input type="range" min={0} max={100} step={0.5} value={layout.bodyTop}
                                            onChange={(e) => setLayout((l) => ({ ...l, bodyTop: +e.target.value }))}
                                            className="w-full accent-green-600" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Horizontal</span><span>{layout.bodyLeft}%</span>
                                        </div>
                                        <input type="range" min={0} max={100} step={0.5} value={layout.bodyLeft}
                                            onChange={(e) => setLayout((l) => ({ ...l, bodyLeft: +e.target.value }))}
                                            className="w-full accent-green-600" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Width</span><span>{layout.bodyWidth}%</span>
                                        </div>
                                        <input type="range" min={10} max={100} step={1} value={layout.bodyWidth}
                                            onChange={(e) => setLayout((l) => ({ ...l, bodyWidth: +e.target.value }))}
                                            className="w-full accent-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Font Size</p>
                                        <div className="flex items-center gap-2">
                                            <Button variant="outline" size="sm" type="button" className="h-7 w-7 p-0"
                                                onClick={() => setLayout((l) => ({ ...l, bodyFontSize: Math.max(0.5, +(l.bodyFontSize - 0.5).toFixed(1)) }))}>
                                                <Minus className="h-3 w-3" />
                                            </Button>
                                            <span className="text-sm font-mono min-w-[4.5rem] text-center">{layout.bodyFontSize} cqw</span>
                                            <Button variant="outline" size="sm" type="button" className="h-7 w-7 p-0"
                                                onClick={() => setLayout((l) => ({ ...l, bodyFontSize: Math.min(15, +(l.bodyFontSize + 0.5).toFixed(1)) }))}>
                                                <Plus className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Alignment</p>
                                        <div className="flex gap-1">
                                            {(["left", "center", "right", "justify"] as const).map((align) => {
                                                const icons = { left: AlignLeft, center: AlignCenter, right: AlignRight, justify: AlignJustify };
                                                const Icon = icons[align];
                                                return (
                                                    <Button key={align} variant={layout.bodyAlign === align ? "default" : "outline"}
                                                        size="sm" type="button" className="h-7 w-7 p-0"
                                                        onClick={() => setLayout((l) => ({ ...l, bodyAlign: align }))}>
                                                        <Icon className="h-3 w-3" />
                                                    </Button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* QR Code block controls */}
                                <div className="p-3 border rounded-lg space-y-3 bg-muted/30">
                                    <p className="text-sm font-semibold">QR Code</p>
                                    <div className="space-y-0.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>From Bottom</span><span>{layout.qrBottom}%</span>
                                        </div>
                                        <input type="range" min={0} max={60} step={0.5} value={layout.qrBottom}
                                            onChange={(e) => setLayout((l) => ({ ...l, qrBottom: +e.target.value }))}
                                            className="w-full accent-green-600" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>From Right</span><span>{layout.qrRight}%</span>
                                        </div>
                                        <input type="range" min={0} max={80} step={0.5} value={layout.qrRight}
                                            onChange={(e) => setLayout((l) => ({ ...l, qrRight: +e.target.value }))}
                                            className="w-full accent-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Size</p>
                                        <div className="flex items-center gap-2">
                                            <Button variant="outline" size="sm" type="button" className="h-7 w-7 p-0"
                                                onClick={() => setLayout((l) => ({ ...l, qrSize: Math.max(3, +(l.qrSize - 1).toFixed(0)) }))}>
                                                <Minus className="h-3 w-3" />
                                            </Button>
                                            <span className="text-sm font-mono min-w-[4.5rem] text-center">{layout.qrSize}% wide</span>
                                            <Button variant="outline" size="sm" type="button" className="h-7 w-7 p-0"
                                                onClick={() => setLayout((l) => ({ ...l, qrSize: Math.min(30, +(l.qrSize + 1).toFixed(0)) }))}>
                                                <Plus className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>

                                <Button onClick={handleSaveLayout} size="sm" className="w-full" disabled={isSavingLayout}>
                                    {isSavingLayout ? "Saving..." : "Save Layout"}
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Participants */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Participants ({participants.length})</CardTitle>
                            <CardDescription>Manage certificate recipients</CardDescription>
                        </div>
                        <div className="flex gap-2">
                            <input ref={bulkFileInputRef} type="file" accept=".json,.csv" className="hidden"
                                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleBulkUpload(f); }} />
                            <Button variant="outline" size="sm"
                                onClick={() => bulkFileInputRef.current?.click()} disabled={isBulkUploading}>
                                <Upload className="h-4 w-4 mr-2" />
                                {isBulkUploading ? "Uploading..." : "Bulk Upload"}
                            </Button>

                            <Dialog open={isParticipantDialogOpen} onOpenChange={(open) => {
                                setIsParticipantDialogOpen(open);
                                if (!open) resetParticipantForm();
                            }}>
                                <DialogTrigger asChild>
                                    <Button size="sm" onClick={resetParticipantForm}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Participant
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
                                    <DialogHeader>
                                        <DialogTitle>{editingParticipant ? "Edit Participant" : "Add Participant"}</DialogTitle>
                                        <DialogDescription>Fill in team and member details</DialogDescription>
                                    </DialogHeader>
                                    <form onSubmit={handleParticipantSubmit} className="space-y-4 mt-2">
                                        <div className="space-y-2">
                                            <Label>Team Name</Label>
                                            <Input placeholder="Team name (or individuals name)"
                                                value={participantForm.teamName}
                                                onChange={(e) => setParticipantForm({ ...participantForm, teamName: e.target.value })}
                                                required />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>University / Institution</Label>
                                            <Input placeholder="University or institution name"
                                                value={participantForm.university}
                                                onChange={(e) => setParticipantForm({ ...participantForm, university: e.target.value })} />
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <Label>Members</Label>
                                                <Button type="button" size="sm" variant="outline"
                                                    onClick={() => setParticipantForm({
                                                        ...participantForm,
                                                        members: [...participantForm.members, { ...emptyMember }],
                                                    })}>
                                                    + Add Member
                                                </Button>
                                            </div>
                                            {participantForm.members.map((member, idx) => (
                                                <div key={idx} className="p-3 border rounded-md space-y-2 bg-muted/30">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-xs font-medium text-muted-foreground">Member #{idx + 1}</span>
                                                        {participantForm.members.length > 1 && (
                                                            <Button type="button" size="sm" variant="ghost"
                                                                className="h-6 w-6 p-0 text-destructive"
                                                                onClick={() => setParticipantForm({
                                                                    ...participantForm,
                                                                    members: participantForm.members.filter((_, i) => i !== idx),
                                                                })}>x</Button>
                                                        )}
                                                    </div>
                                                    <Input placeholder="Full name" value={member.fullName} required
                                                        onChange={(e) => {
                                                            const u = [...participantForm.members];
                                                            u[idx] = { ...u[idx], fullName: e.target.value };
                                                            setParticipantForm({ ...participantForm, members: u });
                                                        }} />
                                                    <Input type="email" placeholder="Email address" value={member.email} required
                                                        onChange={(e) => {
                                                            const u = [...participantForm.members];
                                                            u[idx] = { ...u[idx], email: e.target.value };
                                                            setParticipantForm({ ...participantForm, members: u });
                                                        }} />
                                                    <select className="w-full px-3 py-2 border rounded-md text-sm bg-background"
                                                        value={member.gender}
                                                        onChange={(e) => {
                                                            const u = [...participantForm.members];
                                                            u[idx] = { ...u[idx], gender: e.target.value };
                                                            setParticipantForm({ ...participantForm, members: u });
                                                        }}>
                                                        <option value="their">Prefer not to say (their)</option>
                                                        <option value="his">Male (his)</option>
                                                        <option value="her">Female (her)</option>
                                                    </select>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex justify-end gap-2 pt-2">
                                            <Button type="button" variant="outline" onClick={() => setIsParticipantDialogOpen(false)}>
                                                Cancel
                                            </Button>
                                            <Button type="submit">{editingParticipant ? "Update" : "Add"}</Button>
                                        </div>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Team</TableHead>
                                <TableHead>University</TableHead>
                                <TableHead>Members</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {participants.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                        No participants yet. Add manually or use bulk upload.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                participants.map((p) => (
                                    <TableRow key={p._id}>
                                        <TableCell className="font-medium">{p.teamName}</TableCell>
                                        <TableCell className="text-sm text-muted-foreground">{p.university || "N/A"}</TableCell>
                                        <TableCell>
                                            <div className="space-y-0.5">
                                                {p.members.map((m, i) => (
                                                    <div key={i} className="text-xs">
                                                        <span className="font-medium">{m.fullName}</span>
                                                        <span className="text-muted-foreground ml-1">({m.email})</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right space-x-1">
                                            <Button variant="ghost" size="sm" onClick={() => handleEditParticipant(p)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="sm"
                                                onClick={() => setDeleteConfirm({ isOpen: true, id: p._id })}>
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

            <ConfirmationModal
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, id: null })}
                onConfirm={handleDeleteParticipant}
                title="Remove Participant"
                description="Remove this participant? This cannot be undone."
                confirmText="Remove"
                cancelText="Cancel"
                variant="destructive"
            />
        </div>
    );
}