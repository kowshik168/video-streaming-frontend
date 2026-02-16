"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getRoleFromToken, clearAuthCookie } from "@/lib/auth";

export default function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const role = getRoleFromToken();
    if (!role) {
      clearAuthCookie();
      router.replace("/login");
      return;
    }
    if (role !== "admin") {
      router.replace("/unauthorized");
      return;
    }
    setIsChecking(false);
  }, [router]);

  // Prevent flicker or redirect loops while verifying
  if (isChecking) {
    return <div className="text-center mt-10">Loading...</div>;
  }

  return <>{children}</>;
}
