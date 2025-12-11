import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Allow access to admin routes only for users with moderator or superadmin role
    if (path.startsWith("/admin")) {
      const roles = token?.roles as string[] || [];
      const hasAdminAccess = roles.includes("moderator") || roles.includes("superadmin");
      
      if (!hasAdminAccess) {
        return NextResponse.redirect(new URL("/auth/login", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        
        // Require authentication for /admin routes
        if (path.startsWith("/admin")) {
          return !!token;
        }
        
        return true;
      },
    },
    pages: {
      signIn: "/auth/login",
    },
  }
);

export const config = {
  matcher: ["/admin/:path*"],
};
