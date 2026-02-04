import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { BlogPost } from "@/models/BlogPost";
import { gqlClient } from "@/lib/blog/gql";
import { getPosts } from "@/lib/blog/queries";

interface HashnodePost {
  id: string;
  title: string;
  slug: string;
  brief: string;
  coverImage?: {
    url: string;
  };
  publishedAt: string;
  url: string;
  content: {
    markdown: string;
  };
}

interface HashnodeResponse {
  data: {
    publication: {
      posts: {
        edges: Array<{
          node: HashnodePost;
        }>;
      };
    };
  };
}

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    // Get Hashnode host from environment variable
    const hashnodeHost = process.env.HASHNODE_HOST || "gucc.hashnode.dev";
    
    console.log(`Syncing posts from ${hashnodeHost}...`);

    // Fetch posts from Hashnode
    const response = await gqlClient(getPosts(hashnodeHost))();
    const hashnodeData = response as HashnodeResponse;
    const hashNodePosts = hashnodeData.data.publication.posts.edges;

    console.log(`Fetched ${hashNodePosts.length} posts from Hashnode`);

    let syncedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    for (const edge of hashNodePosts) {
      const post = edge.node;
      
      try {
        // Check if post already exists by hashnodeId or slug
        const existingPost = await BlogPost.findOne({ 
          $or: [
            { hashnodeId: post.id },
            { slug: post.slug }
          ]
        });

        if (existingPost) {
          // Update existing post
          existingPost.title = post.title;
          existingPost.slug = post.slug;
          existingPost.summary = post.brief;
          existingPost.content = post.content.markdown;
          existingPost.coverImageUrl = post.coverImage?.url;
          existingPost.publishedAt = new Date(post.publishedAt);
          existingPost.hashnodeUrl = post.url;
          existingPost.status = "published";
          existingPost.source = "hashnode";
          existingPost.hashnodeId = post.id;
          
          await existingPost.save();
          updatedCount++;
          console.log(`Updated: ${post.title}`);
        } else {
          // Create new post
          await BlogPost.create({
            title: post.title,
            slug: post.slug,
            summary: post.brief,
            content: post.content.markdown,
            coverImageUrl: post.coverImage?.url,
            status: "published",
            publishedAt: new Date(post.publishedAt),
            source: "hashnode",
            hashnodeId: post.id,
            hashnodeUrl: post.url,
          });
          syncedCount++;
          console.log(`Synced: ${post.title}`);
        }
      } catch (error) {
        console.error(`Error syncing post ${post.title}:`, error);
        console.error(`Error details:`, error instanceof Error ? error.message : String(error));
        skippedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Sync completed: ${syncedCount} new, ${updatedCount} updated, ${skippedCount} skipped`,
      stats: {
        synced: syncedCount,
        updated: updatedCount,
        skipped: skippedCount,
        total: hashNodePosts.length,
      },
    });
  } catch (error) {
    console.error("Error syncing Hashnode posts:", error);
    return NextResponse.json(
      { error: "Failed to sync posts from Hashnode" },
      { status: 500 }
    );
  }
}
