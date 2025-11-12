// src/types/next-auth.d.ts
import { DefaultSession, DefaultUser, JWT as DefaultJWT } from "next-auth";

declare module "next-auth" {
  interface User extends DefaultUser {
    id: string;
    username: string;
    role: "admin" | "user";
    token: string;
    refreshToken: string;
    gameRule?: 'none' | 'ByAmount' | 'ByGame';
    user: any; // Replace 'any' with proper type if available
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      username: string;
      role: "admin" | "user";
      token: string;
      refreshToken: string;
      gameRule?: 'none' | 'ByAmount' | 'ByGame';
      user: any; // Replace 'any' with proper type if available
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    name: string | null |undefined;
    email: string |null | undefined;
    username: string;
    role: "admin" | "user";
    token: string;
    refreshToken: string;
    gameRule?: 'none' | 'ByAmount' | 'ByGame';
    user: any; // Replace 'any' with proper type if available
  }
}