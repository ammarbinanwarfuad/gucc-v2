"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { YearsList } from "./YearsList";
import { PersonsList } from "./PersonsList";

export function ExecutivesDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Initialize from URL params directly to avoid setState in effect
  const initialTab = searchParams.get("tab") && ["years", "people"].includes(searchParams.get("tab")!)
    ? searchParams.get("tab")!
    : "years";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Update URL when tab changes
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", value);
    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
      <TabsList className="grid w-full grid-cols-2 max-w-md">
        <TabsTrigger value="years">Years</TabsTrigger>
        <TabsTrigger value="people">People</TabsTrigger>
      </TabsList>

      <TabsContent value="years" className="mt-6">
        <YearsList />
      </TabsContent>

      <TabsContent value="people" className="mt-6">
        <PersonsList />
      </TabsContent>
    </Tabs>
  );
}
