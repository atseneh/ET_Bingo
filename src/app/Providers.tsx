"use client";

import { ReactNode } from "react";
import { SessionProvider as NextAuthSessionProvider } from "next-auth/react";
import { SettingsProvider } from "@/context/SettingsContext";
import { SessionProvider } from "@/context/SessionContext";
import { usePathname } from "next/navigation";

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isLoginRoute = pathname === "/login";

  // On the login route, reduce NextAuth network activity by disabling refetches
  // and skipping the initial session fetch on mount. This prevents duplicate
  // /api/auth/session calls before credentials are submitted.
  const nextAuthProps = isLoginRoute
    ? {
        refetchOnWindowFocus: false,
        refetchInterval: 0,
        refetchWhenOffline: false as const,
      }
    : {};

  return (
    <NextAuthSessionProvider {...nextAuthProps}>
      <SessionProvider>
        <SettingsProvider>
          {children}
        </SettingsProvider>
      </SessionProvider>
    </NextAuthSessionProvider>
  );
}
