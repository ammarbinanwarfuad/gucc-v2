import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { dbConnect } from "@/lib/db/mongoose";
import { User } from "@/models/User";
import bcrypt from "bcrypt";

interface ExtendedUser {
  id: string;
  email: string;
  name?: string;
  roles: string[];
  avatarUrl?: string;
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        await dbConnect();

        const user = await User.findOne({ email: credentials.email });
        if (!user) {
          throw new Error("Invalid email or password");
        }

        const isValidPassword = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );

        if (!isValidPassword) {
          throw new Error("Invalid email or password");
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          roles: user.roles,
          avatarUrl: user.avatarUrl,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        const extendedUser = user as ExtendedUser;
        token.roles = extendedUser.roles || [];
        token.avatarUrl = extendedUser.avatarUrl;
        // Set role based on roles array (for backward compatibility)
        const userRoles = extendedUser.roles || [];
        if (userRoles.includes("superadmin")) {
          token.role = "superadmin";
        } else if (userRoles.includes("moderator")) {
          token.role = "moderator";
        } else {
          token.role = "user";
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const extendedSession = session.user as ExtendedUser & { role?: string };
        extendedSession.id = token.id as string;
        extendedSession.roles = (token.roles as string[]) || [];
        extendedSession.role = (token.role as string) || "user";
        extendedSession.avatarUrl = token.avatarUrl as string | undefined;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
