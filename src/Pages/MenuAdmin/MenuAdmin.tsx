import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaFileAlt,
  FaHome,
  FaMoneyBillWave,
  FaRegClock,
  FaSignOutAlt,
  FaUserEdit,
  FaUsers,
} from "react-icons/fa";
import { useUser } from "../../context/userProvider";
import { ModalConfirm } from "../ModalConfirm/ModalConfirm";
import styles from "./MenuAdmin.module.css";

export function MenuAdmin() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, setUser } = useUser();
  const [showConfirm, setShowConfirm] = useState(false);
  const isManager = user?.role === "manager";

  function getMenuItemClass(isActive = false) {
    return [
      styles.menuItem,
      isActive ? styles.activeMenuItem : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  function handleLogout() {
    localStorage.removeItem("jwt");
    setUser(null);
    navigate("/login");
    setShowConfirm(false);
  }

  return (
    <>
      <header className={`${styles.adminHeader} app-header`}>
        <h1 className={styles.title}>
          <FaRegClock className={styles.titleIcon} aria-hidden="true" />
          勤怠管理システム
        </h1>
        <span className={styles.adminBadge}>
          {isManager ? "MANAGER · VIEW ONLY" : "ADMIN"}
        </span>
      </header>

      <nav
        className={`${styles.adminSidebar} app-sidebar`}
        aria-label="管理者メニュー"
      >
        <ul className={styles.menuList}>
          <li>
            <button
              type="button"
              className={getMenuItemClass(pathname === "/" || pathname === "/admin")}
              onClick={() => navigate(isManager ? "/admin" : "/")}
            >
              <FaHome className={styles.menuIcon} aria-hidden="true" />
              <span>ホームページ</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={getMenuItemClass(pathname === "/employeeManagement")}
              onClick={() => navigate("/employeeManagement")}
            >
              <FaUsers className={styles.menuIcon} aria-hidden="true" />
              <span>社員管理</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={getMenuItemClass(pathname === "/attendanceManager")}
              onClick={() => navigate("/attendanceManager")}
            >
              <FaCalendarAlt className={styles.menuIcon} aria-hidden="true" />
              <span>勤怠管理</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={getMenuItemClass(pathname === "/salaryManagement")}
              onClick={() => navigate("/salaryManagement")}
            >
              <FaMoneyBillWave
                className={styles.menuIcon}
                aria-hidden="true"
              />
              <span>給与管理</span>
            </button>
          </li>
          {!isManager && (
            <>
              <li>
                <button
                  type="button"
                  className={getMenuItemClass(
                    pathname === "/admin/salary-list" ||
                      pathname.startsWith("/admin/salary-detail/"),
                  )}
                  onClick={() => navigate("/admin/salary-list")}
                >
                  <FaFileAlt className={styles.menuIcon} aria-hidden="true" />
                  <span>給与明細</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className={getMenuItemClass(
                    pathname === "/admin/update-profile",
                  )}
                  onClick={() => navigate("/admin/update-profile")}
                >
                  <FaUserEdit className={styles.menuIcon} aria-hidden="true" />
                  <span>個人情報の変更</span>
                </button>
              </li>
            </>
          )}
          {isManager && (
            <li className={styles.personalItem}>
              <button
                type="button"
                className={getMenuItemClass()}
                onClick={() => navigate("/")}
              >
                <FaArrowLeft className={styles.menuIcon} aria-hidden="true" />
                <span>個人画面に戻る</span>
              </button>
            </li>
          )}
          <li className={isManager ? undefined : styles.logoutItem}>
            <button
              type="button"
              className={getMenuItemClass()}
              onClick={() => setShowConfirm(true)}
            >
              <FaSignOutAlt className={styles.menuIcon} aria-hidden="true" />
              <span>ログアウト</span>
            </button>
          </li>
        </ul>
      </nav>
      {showConfirm && (
        <ModalConfirm
          message="ログアウトしますか？"
          onConfirm={handleLogout}
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </>
  );
}
