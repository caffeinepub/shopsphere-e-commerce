import { useRouter } from "@tanstack/react-router";
import type React from "react";
import { useAuth } from "../../contexts/AuthContext";
import Spinner from "../shop/Spinner";

export default function AdminRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    router.navigate({ to: "/login" });
    return null;
  }

  if (user.role !== "admin") {
    router.navigate({ to: "/" });
    return null;
  }

  return <>{children}</>;
}
