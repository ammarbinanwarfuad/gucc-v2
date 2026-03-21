"use client";

import { useState, useEffect, useRef } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Search, User, UserPlus, Loader2 } from "lucide-react";

interface Division {
    key: string;
    label: string;
    order: number;
    isDefault?: boolean;
}

interface PersonResult {
    _id: string;
    name: string;
    studentId?: string;
    email?: string;
    type: "student" | "faculty";
    designation?: string;
    avatarUrl?: string;
    lastPosition?: { year: string; position: string; divisionLabel?: string } | null;
}

interface PositionResult {
    _id: string;
    position: string;
    personId: PersonResult;
    divisionKey?: string;
    divisionLabel?: string;
    displayOrder?: number;
}

interface AssignMemberDialogProps {
    open: boolean;
    year: string;
    divisions: Division[];
    defaultDivisionKey?: string;
    onClose: () => void;
    onCreated: (position: PositionResult) => void;
}

const NO_DIVISION = "__none__";

export function AssignMemberDialog({
    open,
    year,
    divisions,
    defaultDivisionKey,
    onClose,
    onCreated,
}: AssignMemberDialogProps) {
    const [tab, setTab] = useState<"existing" | "new">("existing");

    // Existing person search
    const [query, setQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [searchResults, setSearchResults] = useState<PersonResult[]>([]);
    const [selectedPerson, setSelectedPerson] = useState<PersonResult | null>(null);
    const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    // New person fields
    const [newName, setNewName] = useState("");
    const [newStudentId, setNewStudentId] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [newDesignation, setNewDesignation] = useState("");
    const [newContact, setNewContact] = useState("");

    // Shared position fields — prefer defaultDivisionKey if provided
    const defaultDivKey =
        defaultDivisionKey ??
        divisions.find((d) => d.isDefault)?.key ??
        divisions[0]?.key ??
        "";
    const [divisionKey, setDivisionKey] = useState<string>(defaultDivKey || NO_DIVISION);
    const [positionTitle, setPositionTitle] = useState("");
    const [displayOrder, setDisplayOrder] = useState<string>("");

    // Shared member type — drives both existing-person override and new-person creation
    const [memberType, setMemberType] = useState<"student" | "faculty">("student");

    const [submitting, setSubmitting] = useState(false);

    // Sync memberType when a person is selected from search
    useEffect(() => {
        if (selectedPerson) setMemberType(selectedPerson.type);
    }, [selectedPerson]);

    // Reset when dialog opens/closes
    useEffect(() => {
        if (!open) {
            setTab("existing");
            setQuery("");
            setSearchResults([]);
            setSelectedPerson(null);
            setNewName("");
            setMemberType("student");
            setNewStudentId("");
            setNewEmail("");
            setNewDesignation("");
            setNewContact("");
            setPositionTitle("");
            setDisplayOrder("");
        }
    }, [open]);

    // Sync division key when defaultDivisionKey or divisions change
    useEffect(() => {
        if (open) {
            const def =
                defaultDivisionKey ??
                divisions.find((d) => d.isDefault)?.key ??
                divisions[0]?.key ??
                "";
            setDivisionKey(def || NO_DIVISION);
        }
    }, [open, defaultDivisionKey, divisions]);

    // Debounced person search
    useEffect(() => {
        if (searchTimeout.current) clearTimeout(searchTimeout.current);
        if (!query || query.length < 2) {
            setSearchResults([]);
            return;
        }
        searchTimeout.current = setTimeout(async () => {
            setSearching(true);
            try {
                const res = await fetch(`/api/admin/persons/search?q=${encodeURIComponent(query)}`);
                const data = await res.json();
                setSearchResults(data.persons ?? []);
            } catch {
                // ignore
            } finally {
                setSearching(false);
            }
        }, 300);
    }, [query]);

    async function handleSubmit() {
        if (!positionTitle.trim()) {
            toast.error("Position title is required");
            return;
        }

        if (tab === "existing" && !selectedPerson) {
            toast.error("Please select a person");
            return;
        }

        if (tab === "new" && !newName.trim()) {
            toast.error("Name is required for a new person");
            return;
        }

        setSubmitting(true);
        try {
            const selectedDiv = divisionKey !== NO_DIVISION ? divisions.find((d) => d.key === divisionKey) : null;

            const body: Record<string, unknown> = {
                position: positionTitle.trim(),
                divisionKey: selectedDiv?.key ?? null,
                divisionLabel: selectedDiv?.label ?? null,
                displayOrder: displayOrder ? parseInt(displayOrder) : 999,
            };

            if (tab === "existing") {
                body.personId = selectedPerson!._id;
                body.personTypeOverride = memberType;
            } else {
                body.newPerson = {
                    name: newName.trim(),
                    type: memberType,
                    studentId: newStudentId.trim() || undefined,
                    email: newEmail.trim() || undefined,
                    designation: newDesignation.trim() || undefined,
                    contact: newContact.trim() || undefined,
                };
            }

            const res = await fetch(`/api/admin/executives/${year}/positions`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const data = await res.json();

            if (!res.ok) {
                toast.error(data.error ?? "Failed to assign member");
                return;
            }

            toast.success("Member assigned successfully");
            onCreated(data.position);
            onClose();
        } catch {
            toast.error("Something went wrong");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Assign Member — {year}</DialogTitle>
                    <DialogDescription>
                        Add a person to an executive position for this year.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    {/* Person selection tabs */}
                    <Tabs value={tab} onValueChange={(v) => setTab(v as "existing" | "new")}>
                        <TabsList className="w-full">
                            <TabsTrigger value="existing" className="flex-1">
                                <Search className="h-4 w-4 mr-2" />
                                Existing Person
                            </TabsTrigger>
                            <TabsTrigger value="new" className="flex-1">
                                <UserPlus className="h-4 w-4 mr-2" />
                                New Person
                            </TabsTrigger>
                        </TabsList>

                        {/* ---- Existing person ---- */}
                        <TabsContent value="existing" className="space-y-3 mt-3">
                            <div className="space-y-1">
                                <Label>Search by name or student ID</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        className="pl-9"
                                        placeholder="Type at least 2 characters…"
                                        value={query}
                                        onChange={(e) => {
                                            setQuery(e.target.value);
                                            setSelectedPerson(null);
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Results */}
                            {searching && (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Searching…
                                </div>
                            )}

                            {!searching && searchResults.length > 0 && (
                                <div className="space-y-1 max-h-44 overflow-y-auto border rounded-md p-1">
                                    {searchResults.map((p) => (
                                        <button
                                            key={p._id}
                                            type="button"
                                            onClick={() => { setSelectedPerson(p); setQuery(p.name); setSearchResults([]); }}
                                            className={`w-full text-left flex items-start gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors ${selectedPerson?._id === p._id ? "bg-accent" : ""}`}
                                        >
                                            <User className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                                            <div className="min-w-0">
                                                <div className="font-medium truncate">{p.name}</div>
                                                <div className="text-xs text-muted-foreground flex gap-2 flex-wrap">
                                                    {p.studentId && <span>{p.studentId}</span>}
                                                    {p.designation && <span>{p.designation}</span>}
                                                    <Badge variant="outline" className="text-[10px] h-4 px-1">{p.type}</Badge>
                                                </div>
                                                {p.lastPosition && (
                                                    <div className="text-xs text-blue-500 mt-0.5">
                                                        Last: {p.lastPosition.position} ({p.lastPosition.year})
                                                    </div>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {selectedPerson && (
                                <div className="flex items-center gap-2 p-2 rounded-md border bg-muted/40 text-sm">
                                    <User className="h-4 w-4 text-muted-foreground shrink-0" />
                                    <div>
                                        <span className="font-medium">{selectedPerson.name}</span>
                                        {selectedPerson.studentId && <span className="text-muted-foreground ml-2">{selectedPerson.studentId}</span>}
                                    </div>
                                    <Badge variant={selectedPerson.type === "faculty" ? "default" : "secondary"} className="text-xs shrink-0">
                                        {selectedPerson.type === "faculty" ? "Faculty Advisor" : "Student"}
                                    </Badge>
                                    <button
                                        className="ml-auto text-muted-foreground hover:text-destructive text-xs"
                                        onClick={() => { setSelectedPerson(null); setQuery(""); }}
                                    >
                                        Clear
                                    </button>
                                </div>
                            )}
                        </TabsContent>

                        {/* ---- New person ---- */}
                        <TabsContent value="new" className="space-y-3 mt-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="col-span-2 space-y-1">
                                    <Label>Full Name <span className="text-destructive">*</span></Label>
                                    <Input placeholder="e.g. Ammar Hossain" value={newName} onChange={(e) => setNewName(e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label>Student ID</Label>
                                    <Input placeholder="e.g. 210015000000" value={newStudentId} onChange={(e) => setNewStudentId(e.target.value)} />
                                </div>
                                <div className="col-span-2 space-y-1">
                                    <Label>Designation <span className="text-xs text-muted-foreground">(faculty)</span></Label>
                                    <Input placeholder="e.g. Assistant Professor" value={newDesignation} onChange={(e) => setNewDesignation(e.target.value)} />
                                </div>
                                <div className="col-span-2 space-y-1">
                                    <Label>Email</Label>
                                    <Input type="email" placeholder="e.g. ammar@example.com" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
                                </div>
                                <div className="col-span-2 space-y-1">
                                    <Label>Contact</Label>
                                    <Input placeholder="e.g. +880 17…" value={newContact} onChange={(e) => setNewContact(e.target.value)} />
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>

                    {/* ---- Shared position fields ---- */}
                    <div className="border-t pt-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2 space-y-1">
                                <Label>Position Title <span className="text-destructive">*</span></Label>
                                <Input
                                    placeholder="e.g. President, Vice President…"
                                    value={positionTitle}
                                    onChange={(e) => setPositionTitle(e.target.value)}
                                />
                            </div>

                            <div className="col-span-2 space-y-1">
                                <Label>Member Type</Label>
                                <Select value={memberType} onValueChange={(v) => setMemberType(v as "student" | "faculty")}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="student">🎓 Student Executive</SelectItem>
                                        <SelectItem value="faculty">👨‍🏫 Faculty Advisor</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-muted-foreground">
                                    Determines which section this person appears under.
                                </p>
                            </div>

                            {divisions.length > 0 && (
                                <div className="space-y-1">
                                    <Label>Division</Label>
                                    <Select value={divisionKey} onValueChange={setDivisionKey}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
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
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={submitting}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={submitting}>
                        {submitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                        Assign Member
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
