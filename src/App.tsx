import { Navigate, Outlet, useLocation } from "react-router";
import { Menu } from "./Pages/Menu/menu";
import { useUser } from "./context/userProvider";
import { MenuAdmin } from "./Pages/MenuAdmin/MenuAdmin";
import "./App.css";

export default function App() {
  const { user, isLoading, authError } = useUser();
  const { pathname } = useLocation();
  const isManagerAdminPage =
    user?.role === "manager" &&
    [
      "/admin",
      "/employeeManagement",
      "/SalaryList",
      "/attendanceManager",
      "/salaryManagement",
    ].includes(pathname);
  const isManagerAdminFeaturePage =
    user?.role === "manager" &&
    (pathname === "/admin/update-profile" ||
      pathname === "/admin/salary-list" ||
      pathname.startsWith("/admin/salary-detail/"));

  if (isLoading) {
    return (
      <main className="app-auth-status" role="status">
        ログイン状態を確認しています...
      </main>
    );
  }

  if (authError) {
    return (
      <main className="app-auth-status" role="alert">
        <p>ログイン状態を確認できませんでした: {authError}</p>
        <button type="button" onClick={() => window.location.reload()}>
          再試行
        </button>
      </main>
    );
  }

  if (!user && !localStorage.getItem("jwt")) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      {user?.role === "admin" ||
      isManagerAdminPage ||
      isManagerAdminFeaturePage ? (
        <MenuAdmin />
      ) : (
        <Menu />
      )}
      <main className="app-content">
        <Outlet />
      </main>
    </div>
  );
}
