import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";
import { dbConnect } from "@/lib/db/mongoose";
import { User } from "@/models/User";
import { isSuperadmin } from "@/lib/auth/roles";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !isSuperadmin(session.user)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const { id } = await params;
    // Prevent deleting superadmin
    const user = await User.findById(id);
    if (user?.roles.includes("superadmin")) {
      return NextResponse.json(
        { error: "Cannot delete superadmin" },
        { status: 403 }
      );
    }

    await User.findByIdAndDelete(id);

    return NextResponse.json({ message: "Moderator deleted successfully" });
  } catch (error) {
    console.error("Error deleting moderator:", error);
    return NextResponse.json(
      { error: "Failed to delete moderator" },
      { status: 500 }
    );
  }
}
