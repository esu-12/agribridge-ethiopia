"use client";

import { useEffect, useState, type ReactNode } from "react";
import { apiRequest } from "@/lib/api-client";

export default function AuthGuard({
  children,
}: {
  children: ReactNode;
}) {
  const [status, setStatus] = useState<"checking" | "allowed" | "error">(
    "checking",
  );

  useEffect(() => {
    let active = true;

    async function verifySession() {
      try {
        const response = await apiRequest("/auth/me");

        if (!response.ok) {
          throw new Error("Unable to verify your session.");
        }

        if (active) {
          setStatus("allowed");
        }
      } catch {
        if (active) {
          setStatus("error");
        }
      }
    }

    verifySession();

    return () => {
      active = false;
    };
  }, []);

  if (status === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f7f2]">
        <p className="text-sm font-medium text-[#173f2b]">
          Verifying your session...
        </p>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f7f2] px-4">
        <p className="text-center text-sm text-red-700">
          We couldn&apos;t verify your session. Please check your connection and
          try again.
        </p>
      </main>
    );
  }

  return <>{children}</>;
}
