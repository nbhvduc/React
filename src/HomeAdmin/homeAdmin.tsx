import { useGetTotalEmployee } from "../adminHooks/useGetTotalEmployee";
import { useGetTotalWorkingToday } from "../adminHooks/useGetTotalWorkingToday";
import { useGetTotalOverTime } from "../adminHooks/useGetTotalOverTime";
import { formatMinutesJa } from "../utils/formatTime";
import "../Home/Home.css";
import "./HomeAdmin.css";

export function HomeAdmin() {
  const today = new Date();
  const { totalEmployee } = useGetTotalEmployee();
  const { totalWorkingToday } = useGetTotalWorkingToday();
  const { totalOverTime } = useGetTotalOverTime();

  const yearLabel = today.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
  const dateTime = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(today.getDate()).padStart(2, "0")}`;

  return (
    <main className="home-content">
      <header className="header-and-label">
        <div className="home-header">
          <p className="home-greeting">ホームページ</p>
          <h1 className="home-user">ようこそ,管理者さん</h1>
        </div>
        <time className="monthLabelHome" dateTime={dateTime}>
          <svg
            aria-hidden="true"
            className="date-icon"
            fill="none"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M8 3v3m8-3v3M4.5 9h15M6 5.5h12A1.5 1.5 0 0 1 19.5 7v12A1.5 1.5 0 0 1 18 20.5H6A1.5 1.5 0 0 1 4.5 19V7A1.5 1.5 0 0 1 6 5.5Z"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
            />
          </svg>
          <span>{yearLabel}</span>
        </time>
      </header>

      <section
        className="attandance-time home-admin-metrics"
        aria-label="管理者サマリー"
      >
        <article className="time time--days">
          <div className="metric-top">
            <span className="emoji" aria-hidden="true">
              <svg fill="none" viewBox="0 0 24 24">
                <path
                  d="M4 20V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14M2 20h20M8 8h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
            </span>
            <span className="metric-period">今月</span>
          </div>
          <p className="time-title">総社員数</p>
          <p className="time-value">{totalEmployee?.total_employee ?? 0}</p>
        </article>

        <article className="time time--hours">
          <div className="metric-top">
            <span className="emoji" aria-hidden="true">
              <svg fill="none" viewBox="0 0 24 24">
                <path
                  d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
            </span>
            <span className="metric-period">今月</span>
          </div>
          <p className="time-title">今日の出勤者数</p>
          <p className="time-value">
            {totalWorkingToday?.total_working_today ?? 0}
          </p>
        </article>

        <article className="time time--overtime">
          <div className="metric-top">
            <span className="emoji" aria-hidden="true">
              <svg fill="none" viewBox="0 0 24 24">
                <path
                  d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
            </span>
            <span className="metric-period">今月</span>
          </div>
          <p className="time-title">今日の欠勤者数</p>
          <p className="time-value">
            {totalWorkingToday?.total_not_working_today ?? 0}
          </p>
        </article>

        <article className="time time--overtime">
          <div className="metric-top">
            <span className="emoji" aria-hidden="true">
              <svg fill="none" viewBox="0 0 24 24">
                <path
                  d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
            </span>
            <span className="metric-period">今月</span>
          </div>
          <p className="time-title">今日の残業時間</p>
          <p className="time-value">
            {formatMinutesJa(totalOverTime?.total_overtime_minutes ?? 0)}
          </p>
        </article>
      </section>
    </main>
  );
}