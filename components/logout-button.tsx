"use client";
import { LogOut } from "lucide-react";

export function LogoutButton() {
    // Placeholder: Add real logout logic as needed
    return (
        <button
            type="button"
            className="flex items-center gap-2 px-3 py-2 rounded bg-red-500 text-white hover:bg-red-600 transition"
            onClick={() => alert("Logged out (placeholder)")}
        >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
        </button>
    );
}
