import { useState } from "react";
import { useNavigate } from "react-router";
import "./SalaryList.css";

const years = ["2024", "2025", "2026", "2027", "2028", "2029", "2030"];
const months = Array.from({ length: 12 }, (_, index) => index + 1);

type SalaryListProps = {
  detailPath?: string;
};

export function SalaryList({
  detailPath = "/SalaryDetail",
}: SalaryListProps) {
  const [selectedYear, setSelectedYear] = useState("2026");
  const navigate = useNavigate();

  function handleSalaryDetail(month: number) {
    navigate(`${detailPath}/${selectedYear}/${month}`);
  }

  return (
    <section className="salary-list-page" aria-labelledby="salary-list-title">
      <header className="salary-list-heading">
        <span className="salary-list-eyebrow">PAYROLL</span>
        <h1 id="salary-list-title">Web給与明細</h1>
        <p>ご覧になりたい対象月を選択してください。</p>
      </header>

      <div className="salary-list-card">
        <label className="salary-year-label" htmlFor="salary-year">
          対象年
        </label>
        <select
          id="salary-year"
          className="salary-year-select"
          value={selectedYear}
          onChange={(event) => setSelectedYear(event.target.value)}
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}年
            </option>
          ))}
        </select>

        <div className="salary-month-grid" aria-label="月を選択">
          {months.map((month) => (
            <button
              className="salary-month-button"
              key={month}
              type="button"
              onClick={() => handleSalaryDetail(month)}
            >
              {month}月
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
