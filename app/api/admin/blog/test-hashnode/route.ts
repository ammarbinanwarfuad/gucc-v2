import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { gqlClient } from "@/lib/blog/gql";
import { getPosts } from "@/lib/blog/queries";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const hashnodeHost = process.env.HASHNODE_HOST || "gucc.hashnode.dev";
    
    console.log(`Testing Hashnode API with host: ${hashnodeHost}`);

    const response = await gqlClient(getPosts(hashnodeHost))();
    
    console.log("Full Hashnode Response:", JSON.stringify(response, null, 2));

    return NextResponse.json({
      host: hashnodeHost,
      response: response,
    });
  } catch (error) {
    console.error("Error testing Hashnode API:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to test Hashnode API" },
      { status: 500 }
    );
  }
}
