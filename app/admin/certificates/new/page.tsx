"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

export default function NewCertificatePage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        eventSlug: "",
        eventTitle: "",
        eventDate: "",
        organization: "Green University Computer Club",
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await fetch("/api/admin/certificates", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            if (res.ok) {
                const data = await res.json();
                toast.success("Certificate configuration created");
                router.push(`/admin/certificates/${data.eventSlug ?? formData.eventSlug}`);
            } else {
                const err = await res.json();
                toast.error(err.error || "Failed to create");
            }
        } catch {
            toast.error("Failed to create certificate configuration");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => router.push("/admin/certificates")}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                </Button>
                <h1 className="text-2xl font-bold">New Event Certificate</h1>
            </div>

            <Card className="max-w-xl">
                <CardHeader>
                    <CardTitle>Certificate Configuration</CardTitle>
                    <CardDescription>
                        Set up a new event certificate. You can upload the template and add participants after
                        creation.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="eventTitle">Event Title *</Label>
                            <Input
                                id="eventTitle"
                                placeholder="HackTheAI 2025"
                                value={formData.eventTitle}
                                onChange={(e) => setFormData({ ...formData, eventTitle: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="eventSlug">
                                Event Slug *{" "}
                                <span className="text-xs text-muted-foreground">
                                    (URL-friendly, must match an existing event slug)
                                </span>
                            </Label>
                            <Input
                                id="eventSlug"
                                placeholder="hacktheai-2025"
                                value={formData.eventSlug}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        eventSlug: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                                    })
                                }
                                required
                                pattern="[a-z0-9-]+"
                                title="Lowercase letters, numbers, and hyphens only"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="eventDate">Event Date</Label>
                            <Input
                                id="eventDate"
                                type="date"
                                value={formData.eventDate}
                                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="organization">Organization</Label>
                            <Input
                                id="organization"
                                value={formData.organization}
                                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.push("/admin/certificates")}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Creating..." : "Create & Continue"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
