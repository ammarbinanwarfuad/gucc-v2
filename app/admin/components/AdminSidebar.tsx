"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Calendar,
  Trophy,
  Handshake,
  FileText,
  Users,
  BookOpen,
  Image,
  MessageSquare,
  Menu,
  X,
  Award,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface AdminSidebarProps {
  user: {
    roles: string[];
    name?: string;
    email?: string;
  };
}

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Events", href: "/admin/events", icon: Calendar },
  { name: "Contests", href: "/admin/contests", icon: Trophy },
  { name: "Collaborations", href: "/admin/collaborations", icon: Handshake },
  { name: "Forms", href: "/admin/forms", icon: FileText },
  { name: "Blog", href: "/admin/blog", icon: BookOpen },
  { name: "Executives", href: "/admin/executives", icon: Award },
  { name: "Certificates", href: "/admin/certificates", icon: Award },
  { name: "Messages", href: "/admin/messages", icon: MessageSquare },
  { name: "Media", href: "/admin/media", icon: Image },
  { name: "Users", href: "/admin/users", icon: Users, superadminOnly: true },
];

interface NavLinksProps {
  collapsed?: boolean;
  filteredNavigation: typeof navigation;
  pathname: string;
  onMobileMenuClose: () => void;
}

const NavLinks = ({ collapsed = false, filteredNavigation, pathname, onMobileMenuClose }: NavLinksProps) => (
  <>
    {filteredNavigation.map((item) => {
      const Icon = item.icon;
      const isActive = pathname === item.href;

      return (
        <Link
          key={item.name}
          href={item.href}
          onClick={onMobileMenuClose}
          className={cn(
            "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors",
            isActive
              ? "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
              : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700",
            collapsed && "justify-center"
          )}
          title={collapsed ? item.name : undefined}
        >
          <Icon
            className={cn(
              collapsed ? "h-5 w-5" : "mr-3 h-5 w-5",
              isActive
                ? "text-gray-900 dark:text-white"
                : "text-gray-400 dark:text-gray-500 group-hover:text-gray-500 dark:group-hover:text-gray-400"
            )}
          />
          {!collapsed && item.name}
        </Link>
      );
    })}
  </>
);

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();
  const isSuperadmin = user.roles?.includes("superadmin");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const filteredNavigation = navigation.filter(
    (item) => !item.superadminOnly || isSuperadmin
  );

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden fixed top-4 left-4 z-50 bg-white dark:bg-gray-800 shadow-lg"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Mobile sidebar */}
      {isMobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-800 z-40 md:hidden overflow-y-auto">
            <div className="flex flex-col h-full pt-5 pb-4">
              <div className="flex items-center flex-shrink-0 px-4 mb-8">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  GUCC Admin
                </h1>
              </div>
              <nav className="flex-1 px-2 space-y-1">
                <NavLinks
                  filteredNavigation={filteredNavigation}
                  pathname={pathname}
                  onMobileMenuClose={() => setIsMobileMenuOpen(false)}
                />
              </nav>
            </div>
          </div>
        </>
      )}

      {/* Desktop sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className={cn(
          "flex flex-col transition-all duration-300",
          isCollapsed ? "w-16" : "w-64"
        )}>
          <div className="flex flex-col flex-grow bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 pt-5 pb-4 overflow-y-auto">
            {/* Header with hamburger toggle */}
            <div className={cn(
              "flex items-center flex-shrink-0 px-4 mb-6",
              isCollapsed ? "justify-center" : "justify-between"
            )}>
              {!isCollapsed && (
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  GUCC Admin
                </h1>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="h-8 w-8"
                title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {isCollapsed ? (
                  <ChevronRight className="h-5 w-5" />
                ) : (
                  <ChevronLeft className="h-5 w-5" />
                )}
              </Button>
            </div>

            {/* User info */}
            {!isCollapsed && (
              <div className="px-4 mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {user.name || user.email}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {user.roles?.includes("superadmin") ? "Super Admin" : "Moderator"}
                </p>
              </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 px-2 space-y-1">
              <NavLinks
                collapsed={isCollapsed}
                filteredNavigation={filteredNavigation}
                pathname={pathname}
                onMobileMenuClose={() => setIsMobileMenuOpen(false)}
              />
            </nav>

            {/* Logout button */}
            <div className="px-2 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="ghost"
                onClick={() => signOut({ callbackUrl: "/auth/login" })}
                className={cn(
                  "w-full flex items-center px-2 py-2 text-sm font-medium rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700",
                  isCollapsed && "justify-center"
                )}
                title={isCollapsed ? "Logout" : undefined}
              >
                <LogOut className={cn(
                  isCollapsed ? "h-5 w-5" : "mr-3 h-5 w-5",
                  "text-gray-400 dark:text-gray-500"
                )} />
                {!isCollapsed && "Logout"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
