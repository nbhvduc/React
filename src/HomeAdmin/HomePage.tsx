import { Navigate } from "react-router";
import type { ReactNode } from "react";
import { useUser } from "../context/userProvider";
import { Home } from "../Home/home";
import { HomeAdmin } from "./homeAdmin";

export function HomePage() {
  const { user } = useUser();

  return user?.role === "admin" ? <HomeAdmin /> : <Home />;
}

export function AdminDashboardPage() {
  const { user } = useUser();

  if (user?.role !== "admin" && user?.role !== "manager") {
    return <Navigate to="/" replace />;
  }

  return <HomeAdmin />;
}

export function AdminOnly({ children }: { children: ReactNode }) {
  const { user } = useUser();
  return user?.role === "admin" ? children : <Navigate to="/" replace />;
}
