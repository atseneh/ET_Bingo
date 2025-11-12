// /libs/auth.ts
import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions } from "next-auth";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        try {
          // Performance optimization: Add timeout to prevent hanging
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout

          const res = await fetch(
            "https://blakbingo.com/api/account/login",
            {
              method: "POST",
              headers: { 
                "Content-Type": "application/json",
                // Performance optimization: Add cache headers
                "Cache-Control": "no-cache",
                "Pragma": "no-cache"
              },
              body: JSON.stringify({
                username: credentials.username,
                password: credentials.password
              }),
              signal: controller.signal,
            }
          );

          clearTimeout(timeoutId);
          
          const data = await res.json();
          
          if (res.ok && data.success) {
            // Check if user is deactivated
            if (data.user && data.user.isActive === false) {
              throw new Error("Your account is deactivated. Please contact administrator. Thank you.");
            }
            
            // Performance optimization: Cache user data
            if (typeof window !== 'undefined') {
              sessionStorage.setItem('user_data', JSON.stringify(data.user));
              sessionStorage.setItem('auth_token', data.token);
              sessionStorage.setItem('auth_timestamp', Date.now().toString());
            }

            return {
              id: data.user.id,
              name: data.user.fullName,
              email: data.user.email,
              username: data.user.username,
              role: data.user.adminRole === 1 ? "admin" : "user",
              token: data.token,
              refreshToken: data.refreshToken,
              gameRule: data.user.gameRule || 'none',
              user: data.user
            };
          } else {
            // Handle unsuccessful login (invalid credentials)
            throw new Error("sorry username/password incorrect. contact system administrator");
          }
        } catch (error) {
          console.error("[NextAuth] Login error:", error);
          // Performance optimization: Clear cached data on error
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem('user_data');
            sessionStorage.removeItem('auth_token');
            sessionStorage.removeItem('auth_timestamp');
          }
          
          // Re-throw the error so it can be handled by NextAuth
          if (error instanceof Error) {
            throw error;
          }
        }

        return null;
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 168 * 60 * 60, // 7 days
    updateAge: 1 * 60 * 60, // Update session every 1 hour
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.username = user.username;
        token.role = user.role;
        token.token = user.token;
        token.refreshToken = user.refreshToken;
        token.gameRule = (user as any).gameRule || 'none';
        token.user = (user as any).user;
        
        // Ensure all required fields are present
        if (!token.id || !token.token) {
          // console.error("[NextAuth] JWT callback: Missing required fields", { token, user });
        }
      }
      return token;
    },

    async session({ session, token }) {
      if (token) {
        // Debug logging
        // console.log("[NextAuth] Session callback - token:", token);
        // console.log("[NextAuth] Session callback - session before:", session);
        
        session.user = {
          ...session.user,
          id: token.id as string,
          name: token.name as string,
          email: token.email as string,
          username: token.username as string,
          role: token.role as "admin" | "user",
          token: token.token as string,
          refreshToken: token.refreshToken as string,
          gameRule: (token.gameRule as 'none' | 'ByAmount' | 'ByGame') || 'none',
          user: token.user as any
        };
        
        // Debug logging
        // console.log("[NextAuth] Session callback - session after:", session);
      } else {
        console.log("[NextAuth] Session callback - no token found");
      }
      return session;
    },
  },

  // Performance optimization: Add debug mode for development
  debug: process.env.NODE_ENV === 'development',
};