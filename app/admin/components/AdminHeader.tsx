"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

interface AdminHeaderProps {
  user: {
    name?: string;
    email?: string;
    roles?: string[];
  };
}

export default function AdminHeader({ user }: AdminHeaderProps) {
  return (
    <header className="bg-white dark:bg-gray-800 shadow">
      <div className="flex items-center justify-between px-4 md:px-6 py-4 ml-0 md:ml-0">
        <div className="ml-12 md:ml-0">
          <h2 className="text-lg md:text-2xl font-semibold text-gray-800 dark:text-white truncate">
            Welcome, {user.name?.split(' ')[0] || user.email?.split('@')[0]}
          </h2>
          <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400">
            {user.roles?.includes("superadmin") ? "Super Admin" : "Moderator"}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="flex items-center gap-1 md:gap-2 text-xs md:text-sm"
        >
          <LogOut className="h-3 w-3 md:h-4 md:w-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
