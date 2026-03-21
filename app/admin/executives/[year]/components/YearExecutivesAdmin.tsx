"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import {
  ArrowLeft, Users, Layers, PlusCircle, Pencil, Trash2,
  ChevronLeft, ChevronRight, Plus, Check, X, GraduationCap,
  ZoomIn, ZoomOut, RotateCcw, Save,
} from "lucide-react";
import Link from "next/link";
import { AssignMemberDialog } from "./AssignMemberDialog";
import { EditPositionDialog } from "./EditPositionDialog";

interface Division {
  key: string;
  label: string;
  order: number;
  isDefault?: boolean;
}

interface PersonData {
  _id?: string;
  name?: string;
  type?: string;
  designation?: string;
  studentId?: string;
  avatarUrl?: string;
  avatarPosition?: { x: number; y: number };
  avatarScale?: number;
}

interface PositionRecord {
  _id: string;
  position: string;
  personId: PersonData | null;
  divisionKey?: string | null;
  divisionLabel?: string | null;
  displayOrder?: number;
}

interface YearExecutivesAdminProps {
  year: string;
  executive: {
    _id: string;
    year: string;
    organizationType: string;
    [key: string]: unknown;
  };
  positions: PositionRecord[];
  orgConfig: {
    divisions?: Division[];
    [key: string]: unknown;
  } | null;
}

function sortPositions(list: PositionRecord[]): PositionRecord[] {
  return [...list].sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
}

function generateKey(label: string) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

export function YearExecutivesAdmin({
  year,
  executive,
  positions,
  orgConfig,
}: YearExecutivesAdminProps) {
  const [divisions, setDivisions] = useState<Division[]>(
    [...(orgConfig?.divisions ?? [])].sort((a, b) => a.order - b.order)
  );
  const [positionsList, setPositionsList] = useState<PositionRecord[]>(sortPositions(positions));

  // Active wing tab (key of the currently selected division)
  const [activeWing, setActiveWing] = useState<string>(
    () => [...(orgConfig?.divisions ?? [])].sort((a, b) => a.order - b.order)[0]?.key ?? ""
  );

  // Add-wing inline form
  const [addingWing, setAddingWing] = useState(false);
  const [newWingLabel, setNewWingLabel] = useState("");
  const [savingWing, setSavingWing] = useState(false);

  // Assign member dialog — targetDivKey pre-selects which wing
  const [assignTargetDiv, setAssignTargetDiv] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<PositionRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PositionRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const facultyCount = new Set(
    positionsList
      .filter((p) => p.personId?.type === "faculty" && p.personId?._id)
      .map((p) => String(p.personId!._id))
  ).size;
  const studentCount = new Set(
    positionsList
      .filter((p) => p.personId?.type === "student" && p.personId?._id)
      .map((p) => String(p.personId!._id))
  ).size;

  // ── handlers ──────────────────────────────────────────────────

  function handleCreated(pos: PositionRecord) {
    setPositionsList((prev) => sortPositions([...prev, pos]));
  }

  function handleUpdated(updated: PositionRecord) {
    setPositionsList((prev) =>
      sortPositions(prev.map((p) => (p._id === updated._id ? updated : p)))
    );
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/executives/${year}/positions/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Failed to delete");
        return;
      }
      setPositionsList((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      toast.success("Position removed");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  async function handleAddWing() {
    const label = newWingLabel.trim();
    if (!label) return;
    const key = generateKey(label);
    if (divisions.some((d) => d.key === key)) {
      toast.error("A division with that name already exists");
      return;
    }
    const updated: Division[] = [
      ...divisions,
      { key, label, order: divisions.length, isDefault: false },
    ];
    setSavingWing(true);
    try {
      const res = await fetch(`/api/admin/executives/${year}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationType: executive.organizationType === "simple" ? "wings" : executive.organizationType,
          divisions: updated,
        }),
      });
      if (!res.ok) throw new Error();
      setDivisions(updated);
      setActiveWing(key);
      setNewWingLabel("");
      setAddingWing(false);
      toast.success(`"${label}" added`);
    } catch {
      toast.error("Failed to save wing");
    } finally {
      setSavingWing(false);
    }
  }

  async function handleReorderWing(div: Division, direction: "left" | "right") {
    const idx = divisions.findIndex((d) => d.key === div.key);
    const swapIdx = direction === "left" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= divisions.length) return;
    const updated = [...divisions];
    // swap the two items and reassign order values
    [updated[idx], updated[swapIdx]] = [updated[swapIdx], updated[idx]];
    const reordered = updated.map((d, i) => ({ ...d, order: i }));
    try {
      const res = await fetch(`/api/admin/executives/${year}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationType: executive.organizationType, divisions: reordered }),
      });
      if (!res.ok) throw new Error();
      setDivisions(reordered);
      toast.success(`"${div.label}" moved ${direction}`);
    } catch {
      toast.error("Failed to reorder wings");
    }
  }

  async function handleRemoveWing(div: Division) {
    const hasMembers = positionsList.some((p) => p.divisionKey === div.key);
    if (hasMembers) {
      toast.error(`Remove all members from "${div.label}" first`);
      return;
    }
    const updated = divisions.filter((d) => d.key !== div.key).map((d, i) => ({ ...d, order: i }));
    try {
      const res = await fetch(`/api/admin/executives/${year}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationType: executive.organizationType, divisions: updated }),
      });
      if (!res.ok) throw new Error();
      setDivisions(updated);
      if (activeWing === div.key) setActiveWing(updated[0]?.key ?? "");
      toast.success(`"${div.label}" removed`);
    } catch {
      toast.error("Failed to remove wing");
    }
  }

  // ── render helpers ─────────────────────────────────────────────

  const orgTypeLabel =
    executive.organizationType === "simple"
      ? "Simple"
      : executive.organizationType === "campuses"
        ? "Campuses"
        : "Wings";

  const isSimple = executive.organizationType === "simple" && divisions.length === 0;

  return (
    <div className="space-y-6">
      {/* Back */}
      <div className="flex items-center justify-between">
        <Link href="/admin/executives">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Executives
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">{year} Executives</h1>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Organization Type</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orgTypeLabel}</div>
            <p className="text-xs text-muted-foreground">
              {divisions.length === 0 ? "No divisions" : `${divisions.length} division${divisions.length !== 1 ? "s" : ""}`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faculty Members</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{facultyCount}</div>
            <p className="text-xs text-muted-foreground">Advisors &amp; moderators across all divisions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Student Executives</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentCount}</div>
            <p className="text-xs text-muted-foreground">Student members across all divisions</p>
          </CardContent>
        </Card>
      </div>

      {/* ── Simple org (no divisions) ── */}
      {isSimple ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Members ({positionsList.length})</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => { setAddingWing(true); }}>
                <Plus className="h-4 w-4 mr-1" />
                Add Wing
              </Button>
              <Button size="sm" onClick={() => setAssignTargetDiv("")}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Member
              </Button>
            </div>
          </CardHeader>
          {addingWing && (
            <div className="px-6 pb-4">
              <InlineWingForm
                value={newWingLabel}
                onChange={setNewWingLabel}
                onSave={handleAddWing}
                onCancel={() => { setAddingWing(false); setNewWingLabel(""); }}
                saving={savingWing}
              />
            </div>
          )}
          <CardContent>
            <SectionedPositionList
              positions={positionsList}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
              showDivision={true}
            />
          </CardContent>
        </Card>
      ) : (
        /* ── Wing / Campus tabs ── */
        <div className="space-y-4">
          {/* Tab bar row */}
          <div className="flex items-center gap-2 flex-wrap">
            <Tabs value={activeWing} onValueChange={setActiveWing} className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <TabsList className="flex-wrap h-auto gap-1">
                  {divisions.map((div) => (
                    <TabsTrigger key={div.key} value={div.key}>
                      {div.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {/* Add Wing button */}
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  onClick={() => setAddingWing((v) => !v)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Wing
                </Button>
              </div>

              {/* Inline add-wing form */}
              {addingWing && (
                <div className="mt-3">
                  <InlineWingForm
                    value={newWingLabel}
                    onChange={setNewWingLabel}
                    onSave={handleAddWing}
                    onCancel={() => { setAddingWing(false); setNewWingLabel(""); }}
                    saving={savingWing}
                  />
                </div>
              )}

              {/* One tab content per division */}
              {divisions.map((div) => {
                const divPositions = positionsList.filter((p) => p.divisionKey === div.key);
                return (
                  <TabsContent key={div.key} value={div.key} className="mt-4">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                          <CardTitle>
                            {div.label}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">
                            {divPositions.length} member{divPositions.length !== 1 ? "s" : ""}
                            {" · "}
                            {divPositions.filter((p) => p.personId?.type === "faculty").length} faculty,{" "}
                            {divPositions.filter((p) => p.personId?.type === "student").length} students
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            disabled={divisions.findIndex((d) => d.key === div.key) === 0}
                            onClick={() => handleReorderWing(div, "left")}
                            title="Move tab left"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            disabled={divisions.findIndex((d) => d.key === div.key) === divisions.length - 1}
                            onClick={() => handleReorderWing(div, "right")}
                            title="Move tab right"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleRemoveWing(div)}
                            title={`Remove "${div.label}" wing`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <Button size="sm" onClick={() => setAssignTargetDiv(div.key)}>
                            <PlusCircle className="h-4 w-4 mr-2" />
                            Add Member
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <SectionedPositionList
                          positions={divPositions}
                          onEdit={setEditTarget}
                          onDelete={setDeleteTarget}
                          showDivision={false}
                        />
                      </CardContent>
                    </Card>
                  </TabsContent>
                );
              })}
            </Tabs>
          </div>
        </div>
      )}

      {/* Dialogs */}
      <AssignMemberDialog
        open={assignTargetDiv !== null}
        year={year}
        divisions={divisions}
        defaultDivisionKey={assignTargetDiv ?? undefined}
        onClose={() => setAssignTargetDiv(null)}
        onCreated={handleCreated}
      />

      <EditPositionDialog
        open={!!editTarget}
        year={year}
        position={editTarget}
        divisions={divisions}
        onClose={() => setEditTarget(null)}
        onUpdated={handleUpdated}
      />

      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Remove Position?"
        description={`This will remove ${deleteTarget?.personId?.name ?? "this person"} from the ${deleteTarget?.position ?? ""} position. Their person record is kept.`}
        confirmText={deleting ? "Removing…" : "Remove"}
        variant="destructive"
      />
    </div>
  );
}

// ── Inline wing form ───────────────────────────────────────────────

function InlineWingForm({
  value, onChange, onSave, onCancel, saving,
}: {
  value: string;
  onChange: (v: string) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
}) {
  return (
    <div className="flex items-center gap-2 p-3 border rounded-lg bg-muted/40">
      <Input
        autoFocus
        placeholder="Wing name, e.g. GUCC, VGS Wing, CSS Wing…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSave();
          if (e.key === "Escape") onCancel();
        }}
        className="h-8 text-sm"
      />
      <Button size="sm" onClick={onSave} disabled={saving || !value.trim()} className="shrink-0">
        <Check className="h-4 w-4 mr-1" />
        Add
      </Button>
      <Button size="sm" variant="ghost" onClick={onCancel} disabled={saving} className="shrink-0">
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}

// ── SectionedPositionList ───────────────────────────────────────────

function SectionedPositionList({
  positions,
  onEdit,
  onDelete,
  showDivision = true,
}: {
  positions: PositionRecord[];
  onEdit: (pos: PositionRecord) => void;
  onDelete: (pos: PositionRecord) => void;
  showDivision?: boolean;
}) {
  const faculty = positions.filter((p) => p.personId?.type === "faculty");
  const students = positions.filter((p) => p.personId?.type !== "faculty");

  if (positions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-6 text-center">
        No members yet. Click &quot;Add Member&quot; to assign one.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <GraduationCap className="h-4 w-4 text-green-600" />
          <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Faculty Advisors
          </h4>
        </div>
        {faculty.length === 0 ? (
          <p className="text-sm text-muted-foreground pl-1 py-1">No faculty members assigned.</p>
        ) : (
          <PositionList
            positions={faculty}
            onEdit={onEdit}
            onDelete={onDelete}
            showDivision={showDivision}
          />
        )}
      </div>
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Users className="h-4 w-4 text-green-600" />
          <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Student Executives
          </h4>
        </div>
        {students.length === 0 ? (
          <p className="text-sm text-muted-foreground pl-1 py-1">No student executives assigned.</p>
        ) : (
          <PositionList
            positions={students}
            onEdit={onEdit}
            onDelete={onDelete}
            showDivision={showDivision}
          />
        )}
      </div>
    </div>
  );
}

// ── PositionList ──────────────────────────────────────────────────

interface PositionListProps {
  positions: PositionRecord[];
  onEdit: (pos: PositionRecord) => void;
  onDelete: (pos: PositionRecord) => void;
  showDivision?: boolean;
}

function PositionList({ positions, onEdit, onDelete, showDivision = true }: PositionListProps) {
  if (positions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-6 text-center">
        No members yet. Click &quot;Add Member&quot; to assign one.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {positions.map((pos) => (
        <PositionRow
          key={String(pos._id)}
          pos={pos}
          showDivision={showDivision}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

// ── PositionRow ───────────────────────────────────────────────────

function PositionRow({
  pos, showDivision, onEdit, onDelete,
}: {
  pos: PositionRecord;
  showDivision?: boolean;
  onEdit: (pos: PositionRecord) => void;
  onDelete: (pos: PositionRecord) => void;
}) {
  const person = pos.personId;
  const [photoOpen, setPhotoOpen] = useState(false);
  const [imgPos, setImgPos] = useState(person?.avatarPosition ?? { x: 0, y: 0 });
  const [scale, setScale] = useState(person?.avatarScale ?? 1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const draggedRef = useRef(false);

  const isDirty =
    imgPos.x !== (person?.avatarPosition?.x ?? 0) ||
    imgPos.y !== (person?.avatarPosition?.y ?? 0) ||
    scale !== (person?.avatarScale ?? 1);

  const avatarSrc = person?.avatarUrl
    ? person.avatarUrl
    : person?.studentId
      ? `/executives/${person.studentId}.png`
      : null;
  const hasPhoto = !!avatarSrc;

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    draggedRef.current = false;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) draggedRef.current = true;
      setImgPos((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
      setDragStart({ x: e.clientX, y: e.clientY });
    },
    [isDragging, dragStart]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    if (!draggedRef.current) setPhotoOpen((v) => !v);
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleSave = async () => {
    if (!person?.studentId && !person?._id) {
      toast.error("Cannot save — person has no ID");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/save-avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: person?.studentId,
          personId: person?._id,
          avatarPosition: imgPos,
          avatarScale: scale,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to save");
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      toast.success(`Saved photo for ${person?.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Card body — mirrors public ExecutiveCard layout */}
      <div className="relative overflow-hidden min-h-[7.5rem] hover:bg-muted/30 transition-colors">
        {/* Left: text + action buttons */}
        <div className="p-4 pr-28">
          <div className="font-medium text-sm">{pos.position}</div>
          <div className="text-sm text-muted-foreground truncate">{person?.name ?? "Unknown"}</div>
          {person?.designation && (
            <div className="text-xs text-muted-foreground">{person.designation}</div>
          )}
          {showDivision && pos.divisionLabel && (
            <Badge variant="outline" className="text-xs mt-1">{pos.divisionLabel}</Badge>
          )}
          <div className="flex items-center gap-1 mt-2">
            <Badge variant={person?.type === "faculty" ? "default" : "secondary"} className="text-xs">
              {person?.type ?? "?"}
            </Badge>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(pos)} title="Edit">
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => onDelete(pos)} title="Remove">
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Avatar — exact same position as public card; drag to reposition, click to toggle controls */}
        {hasPhoto && (
          <div
            className={`absolute -right-8 -top-4 w-40 h-40 select-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
            style={{ transform: `translate(${imgPos.x}px, ${imgPos.y}px)` }}
            onMouseDown={handleMouseDown}
            title="Drag to reposition · click to toggle scale controls"
          >
            <Image
              src={avatarSrc!}
              alt={person?.name ?? ""}
              width={160}
              height={160}
              className="object-contain pointer-events-none"
              style={{ transform: `scale(${scale})`, transformOrigin: "center bottom" }}
              unoptimized
              draggable={false}
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          </div>
        )}
      </div>

      {/* Scale controls — toggled by clicking the photo */}
      {photoOpen && hasPhoto && (
        <div className="border-t bg-muted/5 px-4 py-3 space-y-2">
          <div className="flex items-center gap-2">
            <ZoomOut className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <Slider
              value={[scale]}
              min={0.4}
              max={2.5}
              step={0.05}
              onValueChange={(v) => setScale(v[0])}
              className="flex-1"
            />
            <ZoomIn className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground font-mono">
              x:{imgPos.x.toFixed(0)} y:{imgPos.y.toFixed(0)} s:{scale.toFixed(2)}
            </span>
            <div className="flex gap-1">
              <Button
                size="sm" variant="ghost" className="h-7 px-2"
                onClick={() => { setImgPos({ x: 0, y: 0 }); setScale(1); }}
                title="Reset"
              >
                <RotateCcw className="h-3 w-3" />
              </Button>
              <Button
                size="sm"
                className={`h-7 px-3 text-xs ${saved ? "bg-green-600 hover:bg-green-600" : ""}`}
                onClick={handleSave}
                disabled={saving || !isDirty}
              >
                <Save className="h-3 w-3 mr-1" />
                {saved ? "Saved!" : saving ? "…" : "Save"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
