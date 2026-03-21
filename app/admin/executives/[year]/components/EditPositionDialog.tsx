"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

interface Division {
    key: string;
    label: string;
    order: number;
    isDefault?: boolean;
}

interface PositionData {
    _id: string;
    position: string;
    divisionKey?: string | null;
    divisionLabel?: string | null;
    displayOrder?: number;
    personId: { name?: string; studentId?: string; type?: string; _id?: string; avatarUrl?: string; avatarPosition?: { x: number; y: number }; avatarScale?: number } | null;
}

interface PositionResult {
    _id: string;
    position: string;
    personId: { name?: string; studentId?: string; type?: string; _id?: string; avatarUrl?: string; avatarPosition?: { x: number; y: number }; avatarScale?: number } | null;
    divisionKey?: string | null;
    divisionLabel?: string | null;
    displayOrder?: number;
}

interface EditPositionDialogProps {
    open: boolean;
    year: string;
    position: PositionData | null;
    divisions: Division[];
    onClose: () => void;
    onUpdated: (position: PositionResult) => void;
}

const NO_DIVISION = "__none__";

export function EditPositionDialog({
    open,
    year,
    position,
    divisions,
    onClose,
    onUpdated,
}: EditPositionDialogProps) {
    const [positionTitle, setPositionTitle] = useState("");
    const [divisionKey, setDivisionKey] = useState<string>(NO_DIVISION);
    const [displayOrder, setDisplayOrder] = useState<string>("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (open && position) {
            setPositionTitle(position.position ?? "");
            setDivisionKey(position.divisionKey || NO_DIVISION);
            setDisplayOrder(position.displayOrder !== undefined ? String(position.displayOrder) : "");
        }
    }, [open, position]);

    async function handleSubmit() {
        if (!position) return;
        if (!positionTitle.trim()) {
            toast.error("Position title is required");
            return;
        }

        setSubmitting(true);
        try {
            const selectedDiv =
                divisionKey !== NO_DIVISION ? divisions.find((d) => d.key === divisionKey) : null;

            const body: Record<string, unknown> = {
                position: positionTitle.trim(),
                divisionKey: selectedDiv?.key ?? null,
                divisionLabel: selectedDiv?.label ?? null,
                displayOrder: displayOrder ? parseInt(displayOrder) : 999,
            };

            const res = await fetch(
                `/api/admin/executives/${year}/positions/${position._id}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(body),
                }
            );

            const data = await res.json();

            if (!res.ok) {
                toast.error(data.error ?? "Failed to update position");
                return;
            }

            toast.success("Position updated");
            onUpdated(data.position);
            onClose();
        } catch {
            toast.error("Something went wrong");
        } finally {
            setSubmitting(false);
        }
    }

    const personName = position?.personId?.name ?? "Unknown";

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>Edit Position</DialogTitle>
                    <DialogDescription>
                        Editing position for <span className="font-medium">{personName}</span>
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    <div className="space-y-1">
                        <Label>Position Title <span className="text-destructive">*</span></Label>
                        <Input
                            placeholder="e.g. President"
                            value={positionTitle}
                            onChange={(e) => setPositionTitle(e.target.value)}
                        />
                    </div>

                    {divisions.length > 0 && (
                        <div className="space-y-1">
                            <Label>Division</Label>
                            <Select value={divisionKey} onValueChange={setDivisionKey}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={NO_DIVISION}>— None —</SelectItem>
                                    {divisions.map((d) => (
                                        <SelectItem key={d.key} value={d.key}>
                                            {d.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    <div className="space-y-1">
                        <Label>Display Order</Label>
                        <Input
                            type="number"
                            placeholder="999"
                            value={displayOrder}
                            onChange={(e) => setDisplayOrder(e.target.value)}
                            min={0}
                            max={9999}
                        />
                        <p className="text-xs text-muted-foreground">Lower numbers appear first.</p>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={submitting}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={submitting}>
                        {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
