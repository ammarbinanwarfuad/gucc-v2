"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import { toast } from "sonner";

interface Division {
    key: string;
    label: string;
    order: number;
    isDefault?: boolean;
}

interface ManageDivisionsPanelProps {
    year: string;
    organizationType: string;
    initialDivisions: Division[];
    onUpdate: (divisions: Division[]) => void;
}

export function ManageDivisionsPanel({
    year,
    organizationType,
    initialDivisions,
    onUpdate,
}: ManageDivisionsPanelProps) {
    const [divisions, setDivisions] = useState<Division[]>(
        [...initialDivisions].sort((a, b) => a.order - b.order)
    );
    const [newLabel, setNewLabel] = useState("");
    const [saving, setSaving] = useState(false);

    const generateKey = (label: string) =>
        label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_|_$/g, "");

    const handleAdd = () => {
        if (!newLabel.trim()) return;
        const key = generateKey(newLabel);
        if (divisions.some((d) => d.key === key)) {
            toast.error("A division with this key already exists");
            return;
        }
        const updated = [
            ...divisions,
            {
                key,
                label: newLabel.trim(),
                order: divisions.length,
                isDefault: divisions.length === 0,
            },
        ];
        setDivisions(updated);
        setNewLabel("");
    };

    const handleRemove = (key: string) => {
        const wasDefault = divisions.find((d) => d.key === key)?.isDefault;
        const updated = divisions
            .filter((d) => d.key !== key)
            .map((d, i) => ({ ...d, order: i }));
        // Re-assign default to first if we removed the default
        if (wasDefault && updated.length > 0) {
            updated[0].isDefault = true;
        }
        setDivisions(updated);
    };

    const handleLabelChange = (key: string, label: string) => {
        setDivisions(divisions.map((d) => (d.key === key ? { ...d, label } : d)));
    };

    const handleSetDefault = (key: string) => {
        setDivisions(divisions.map((d) => ({ ...d, isDefault: d.key === key })));
    };

    const handleMove = (index: number, direction: "up" | "down") => {
        const swapIndex = direction === "up" ? index - 1 : index + 1;
        if (swapIndex < 0 || swapIndex >= divisions.length) return;
        const updated = [...divisions];
        [updated[index], updated[swapIndex]] = [updated[swapIndex], updated[index]];
        setDivisions(updated.map((d, i) => ({ ...d, order: i })));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await fetch(`/api/admin/executives/${year}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ organizationType, divisions }),
            });
            if (response.ok) {
                toast.success("Divisions saved");
                onUpdate(divisions);
            } else {
                const data = await response.json();
                toast.error(data.error || "Failed to save divisions");
            }
        } catch {
            toast.error("Error saving divisions");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">Manage Divisions / Wings</CardTitle>
                <CardDescription>
                    Configure the tabs shown on the public page for {year}. The default
                    division is shown first.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Division rows */}
                <div className="space-y-2">
                    {divisions.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">
                            No divisions yet. Add one below.
                        </p>
                    )}
                    {divisions.map((div, index) => (
                        <div
                            key={div.key}
                            className="flex items-center gap-2 p-2 border rounded-md bg-muted/30"
                        >
                            {/* Reorder */}
                            <div className="flex flex-col">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-5 w-5"
                                    onClick={() => handleMove(index, "up")}
                                    disabled={index === 0}
                                >
                                    <ChevronUp className="h-3 w-3" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-5 w-5"
                                    onClick={() => handleMove(index, "down")}
                                    disabled={index === divisions.length - 1}
                                >
                                    <ChevronDown className="h-3 w-3" />
                                </Button>
                            </div>

                            {/* Label input */}
                            <Input
                                value={div.label}
                                onChange={(e) => handleLabelChange(div.key, e.target.value)}
                                className="flex-1 h-8"
                            />

                            {/* Key display */}
                            <span className="text-xs text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded shrink-0">
                                {div.key}
                            </span>

                            {/* Default toggle */}
                            {div.isDefault ? (
                                <Badge variant="default" className="text-xs shrink-0">
                                    Default
                                </Badge>
                            ) : (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs h-6 px-2 shrink-0"
                                    onClick={() => handleSetDefault(div.key)}
                                >
                                    Set Default
                                </Button>
                            )}

                            {/* Remove */}
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:text-destructive shrink-0"
                                onClick={() => handleRemove(div.key)}
                                disabled={div.isDefault && divisions.length > 1}
                                title={
                                    div.isDefault && divisions.length > 1
                                        ? "Cannot remove the default division"
                                        : "Remove division"
                                }
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    ))}
                </div>

                {/* Add new division */}
                <div className="flex gap-2">
                    <Input
                        placeholder="New tab label (e.g. CSS Wing)"
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                        className="flex-1"
                    />
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleAdd}
                        disabled={!newLabel.trim()}
                    >
                        <Plus className="h-4 w-4 mr-1" />
                        Add
                    </Button>
                </div>

                <Button onClick={handleSave} disabled={saving} className="w-full">
                    {saving ? "Saving..." : "Save Divisions"}
                </Button>
            </CardContent>
        </Card>
    );
}
