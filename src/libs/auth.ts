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

        const isDev = process.env.NODE_ENV === "development";
        const startTime = performance.now();
        
          console.log(
            `[NextAuth] 🕒 Login attempt started at: ${new Date().toLocaleTimeString()}`
          );

        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 1000); // 8s timeout

          const res = await fetch("https://blakbingo.com/api/account/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-cache",
              "Pragma": "no-cache",
            },
            body: JSON.stringify({
              username: credentials.username.trim(),
              password: credentials.password,
            }),
            signal: controller.signal,
          });

          clearTimeout(timeoutId);
          const endTime = performance.now();
          const duration = (endTime - startTime).toFixed(2);

          if (isDev)
            console.log(
              `[NextAuth] ⏱️ Login API call finished at: ${new Date().toLocaleTimeString()} (${duration} ms total)`
            );

          const data = await res.json();

          if (res.ok && data.success) {
            if (data.user && data.user.isActive === false) {
              throw new Error(
                "Your account is deactivated. Please contact administrator. Thank you."
              );
            }

            // Cache user data in sessionStorage (browser only)
            if (typeof window !== "undefined") {
              sessionStorage.setItem("user_data", JSON.stringify(data.user));
              sessionStorage.setItem("auth_token", data.token);
              sessionStorage.setItem("auth_timestamp", Date.now().toString());
            }

            if (isDev)
              console.log(
                `[NextAuth] ✅ Login successful for user: ${data.user.username} | Total time: ${duration} ms`
              );

            return {
              id: data.user.id,
              name: data.user.fullName,
              email: data.user.email,
              username: data.user.username,
              role: data.user.adminRole === 1 ? "admin" : "user",
              token: data.token,
              refreshToken: data.refreshToken,
              gameRule: data.user.gameRule || "none",
              user: data.user,
            };
          } else {
            throw new Error(
              "Sorry, username/password incorrect. Please contact system administrator."
            );
          }
        } catch (error) {
          const endTime = performance.now();
          const duration = (endTime - startTime).toFixed(2);
          if (isDev)
            console.error(
              `[NextAuth] ❌ Login failed after ${duration} ms`,
              error
            );

          // Clear cached data on error
          if (typeof window !== "undefined") {
            sessionStorage.removeItem("user_data");
            sessionStorage.removeItem("auth_token");
            sessionStorage.removeItem("auth_timestamp");
          }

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
    updateAge: 1 * 60 * 60, // Refresh session every 1h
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
        token.gameRule = (user as any).gameRule || "none";
        token.user = (user as any).user;
      }
      return token;
    },

    async session({ session, token }) {
      if (token) {
        session.user = {
          ...session.user,
          id: token.id as string,
          name: token.name as string,
          email: token.email as string,
          username: token.username as string,
          role: token.role as "admin" | "user",
          token: token.token as string,
          refreshToken: token.refreshToken as string,
          gameRule: (token.gameRule as "none" | "ByAmount" | "ByGame") || "none",
          user: token.user as any,
        };
      }
      return session;
    },
  },

  debug: process.env.NODE_ENV === "development",
};
