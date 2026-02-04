import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { redirect } from "next/navigation";
import { ExecutivesDashboard } from "./components/ExecutivesDashboard";

export const metadata = {
  title: "Manage Executives | Admin",
  description: "Manage executive panel members and positions"
};

export default async function ExecutivesAdminPage() {
  const session = await getServerSession(authOptions);

  if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
    redirect("/auth/login");
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Executive Panel Management</h1>
        <p className="text-muted-foreground">
          Manage persons, positions, and organizational structure using the person-centric model
        </p>
      </div>

      <ExecutivesDashboard />
    </div>
  );
}
