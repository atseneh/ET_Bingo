"use client";

import React, { useState, useCallback } from "react";
import Image from "next/image";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

const LoginForm = React.memo(function LoginForm({
  onSubmit,
  loading,
}: {
  onSubmit: (username: string, password: string) => Promise<void>;
  loading: boolean;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(username, password);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 md:gap-5"
      autoComplete="on"
    >
      <input
        type="text"
        name="username"
        placeholder="Username:"
        required
        autoComplete="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="w-full max-w-56 border-b border-gray-200 px-4 py-2 md:py-3 text-sm md:text-base"
      />
      <input
        type="password"
        name="password"
        placeholder="Password:"
        required
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full max-w-56 border-b py-2 md:py-3 text-sm md:text-base"
      />
      <div className="w-full max-w-56 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className={`bg-[#d9534f] hover:bg-[#c9302c] disabled:bg-gray-400 text-white font-medium py-2 px-6 md:px-8 rounded-sm text-xs md:text-sm transition-all duration-200 w-fit ${
            loading ? "scale-95 opacity-70" : ""
          }`}
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </div>
    </form>
  );
});

const ErrorBanner = React.memo(function ErrorBanner({
  error,
  onClose,
}: {
  error: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed top-0 left-0 w-full bg-red-500 text-white p-3 text-center shadow-md z-50">
      <span>{error}</span>
      <button
        className="absolute right-4 top-1/2 -translate-y-1/2 text-white text-xl"
        onClick={onClose}
      >
        ×
      </button>
    </div>
  );
});

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastSubmitAt, setLastSubmitAt] = useState(0);

 const handleSubmit = useCallback(
  async (username: string, password: string) => {
    if (loading) return;

    setLoading(true);
    setError("");

    const startTime = performance.now();
    console.log(`[NextAuth] 🕒 Login started at ${new Date().toLocaleTimeString()}`);

    // ⏳ Step 1 — optimistic visual feedback
    // This gives instant UI response
    const optimisticRedirect = setTimeout(() => {
      router.replace("/dashboard?auth=pending");
    }, 350);

    try {
      // 🔐 Step 2 — perform the actual login
      const res = await signIn("credentials", {
        redirect: false,
        username,
        password,
        callbackUrl: "/dashboard",
      });

      const endTime = performance.now();
      console.log(`[NextAuth] ⏱️ Login API completed in ${(endTime - startTime).toFixed(2)} ms`);

      if (res?.ok) {
        clearTimeout(optimisticRedirect);

        // ✅ Only redirect once login truly succeeded
        console.log(`[NextAuth] ✅ Login successful for user: ${username}`);

        // Smooth UI feedback before final redirect
        setTimeout(() => {
          router.replace("/dashboard");
        }, 200);
      } else {
        clearTimeout(optimisticRedirect);
        setLoading(false);

        console.warn(`[NextAuth] ❌ Login failed for ${username}. Error:`, res?.error);

        if (res?.error?.includes("balance") || res?.error?.includes("deactivated")) {
          setError(res.error);
        } else if (res?.error === "CredentialsSignin") {
          setError("Sorry, username/password incorrect. Contact system administrator.");
        } else {
          setError(res?.error || "Login failed. Please try again.");
        }
      }
    } catch (err: any) {
      clearTimeout(optimisticRedirect);
      setLoading(false);
      console.error(`[NextAuth] ❗ Network or unexpected error:`, err);
      setError("Network error or timeout. Please try again.");
    }
  },
  [loading, router]
);

  return (
    <main className="min-h-screen bg-[#f1f2f7] pt-8 md:pt-32 flex flex-col">
      {error && <ErrorBanner error={error} onClose={() => setError("")} />}

      <div className="w-full max-w-7xl bg-[#f9f9f9] pb-6 pr-5 overflow-hidden mx-auto">
        <div className="bg-white flex flex-col md:flex-row items-center md:items-start shadow-sm p-4 md:p-0">
          <div className="logo flex justify-center items-center w-full md:w-auto mb-6 md:mb-0">
            <Image
              src="/BlackBingo.png"
              alt="Logo"
              width={350}
              height={350}
              className="object-contain w-[250px] md:w-[350px]"
              priority
            />
          </div>

          <div className="flex-1 w-full md:w-auto pt-0 md:pt-6 px-4 md:px-0">
            <h2 className="text-[20px] md:text-[24px] font-[600] text-black/85 mb-3 md:mb-5">
              BLACK BINGO
            </h2>
            <p className="text-[13px] md:text-[14px] text-black/65 max-w-[200px] mb-4 md:mb-0">
              Welcome back! Log in to your account to start today&apos;s activities:
            </p>
            <LoginForm onSubmit={handleSubmit} loading={loading} />
          </div>
        </div>
      </div>
    </main>
  );
}
