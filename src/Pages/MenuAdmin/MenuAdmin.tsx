import { useState } from "react";
import { useNavigate } from "react-router";
import { useUser } from "../../context/userProvider";
import { ModalConfirm } from "../ModalConfirm/ModalConfirm";
import styles from "./MenuAdmin.module.css";

export function MenuAdmin() {
  const navigate = useNavigate();
  const { setUser } = useUser();
  const [showConfirm, setShowConfirm] = useState(false);

  function handleLogout() {
    localStorage.removeItem("jwt");
    setUser(null);
    navigate("/login");
    setShowConfirm(false);
  }

  return (
    <>
      <header className={`${styles.adminHeader} app-header`}>
        <h1 className={styles.title}>勤怠管理システム</h1>
        <span className={styles.adminBadge}>ADMIN</span>
      </header>

      <nav
        className={`${styles.adminSidebar} app-sidebar`}
        aria-label="管理者メニュー"
      >
        <ul className={styles.menuList}>
          <li>
            <button
              type="button"
              className={styles.menuItem}
              onClick={() => navigate("/")}
            >
              ホームページ
            </button>
          </li>
          <li>
            <button
              type="button"
              className={styles.menuItem}
              onClick={() => navigate("/employeeManagement")}
            >
              社員管理
            </button>
          </li>
          <li>
            <button
              type="button"
              className={styles.menuItem}
              onClick={() => navigate("/SalaryList")}
            >
              勤務管理
            </button>
          </li>
          <li>
            <button
              type="button"
              className={styles.menuItem}
              onClick={() => navigate("/changepassword")}
            >
              給与管理
            </button>
          </li>
          <li>
            <button type="button" className={styles.menuItem}>
              給与明細
            </button>
          </li>
          <li>
            <button type="button" className={styles.menuItem}>
              設定
            </button>
          </li>
          <li className={styles.logoutItem}>
            <button
              type="button"
              className={styles.menuItem}
              onClick={() => setShowConfirm(true)}
            >
              ログアウト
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
