import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth/authOptions";
import AdminSidebar from "./components/AdminSidebar";
import AdminTopbar from "./components/AdminTopbar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user as { roles?: string[]; name?: string; email?: string; [key: string]: unknown };
  const isModerator = user.roles?.includes("moderator") || user.roles?.includes("superadmin");

  if (!isModerator) {
    redirect("/");
  }

  // Ensure roles is always an array for components
  const userWithRoles = {
    ...user,
    roles: user.roles || []
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <AdminSidebar user={userWithRoles} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminTopbar user={userWithRoles} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
