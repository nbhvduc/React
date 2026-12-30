import { FaEnvelope, FaUser } from "react-icons/fa";
import { Navigate, useNavigate, useParams } from "react-router";
import { useEmployeeInfo } from "../../userHooks/useEmployeeInfo";
import { useGetSalaryEmployee } from "../../userHooks/useGetSalary";
import "./SalaryDetail.css";

type SalaryDetailProps = {
  detailPath?: string;
  listPath?: string;
};

export function SalaryDetail({
  detailPath = "/SalaryDetail",
  listPath = "/SalaryList",
}: SalaryDetailProps) {
  const { year, month } = useParams();
  const selectedYear = Number(year);
  const selectedMonth = Number(month);

  if (
    !Number.isInteger(selectedYear) ||
    selectedYear < 1 ||
    !Number.isInteger(selectedMonth) ||
    selectedMonth < 1 ||
    selectedMonth > 12
  ) {
    return <Navigate to={listPath} replace />;
  }

  return (
    <SalaryDetailContent
      year={selectedYear}
      month={selectedMonth}
      detailPath={detailPath}
    />
  );
}

function SalaryDetailContent({
  year,
  month,
  detailPath,
}: {
  year: number;
  month: number;
  detailPath: string;
}) {
  const navigate = useNavigate();
  const selectedDate = new Date(year, month - 1, 1);
  const { SalaryInfo } = useGetSalaryEmployee(year, month);
  const { employee } = useEmployeeInfo();

  function navigateToMonth(offset: number) {
    const targetDate = new Date(year, month - 1 + offset, 1);
    navigate(`${detailPath}/${targetDate.getFullYear()}/${targetDate.getMonth() + 1}`);
  }

  const today = new Date();
  const isCurrentOrFutureMonth =
    year > today.getFullYear() ||
    (year === today.getFullYear() && month >= today.getMonth() + 1);
  const monthLabel = selectedDate.toLocaleDateString("ja-JP", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="salary-detail-page">
      <nav className="salary-month-navigation" aria-label="給与明細の月を移動">
        <button
          className="goToPreviousMonth"
          type="button"
          onClick={() => navigateToMonth(-1)}
        >
          ＜先月
        </button>
        <h1 className="monthLabel">{monthLabel}</h1>
        <button
          className="goToNextMonth"
          type="button"
          onClick={() => navigateToMonth(1)}
          disabled={isCurrentOrFutureMonth}
        >
          ＞来月
        </button>
      </nav>
      <div className="salary-overview">
        <section className="salary-profile-panel">
          <div>
            <h2 className="employee-name">
              <FaUser className="icon-employee" aria-hidden="true" />
              給与明細
            </h2>
            <p className="p">給与の詳細を確認できます。</p>
          </div>
          <div className="salary-employee-card">
            <div className="name-role-row">
              <p className="info-grid-container-name">{employee?.name}</p>
              <span className="info-grid-container-span">
                {employee?.role_label}
              </span>
            </div>
            <div className="info-grid-container-email">
              <div className="icon-user">
                <FaEnvelope className="icon" aria-hidden="true" />
                <span className="email-label">メールアドレス</span>
              </div>
              <span>{employee?.email}</span>
            </div>
            <div className="info-grid-container-role">
              <div className="icon-user">
                <FaUser className="icon" aria-hidden="true" />
                <span>役割</span>
              </div>
              <span>{employee?.role_label}</span>
            </div>
          </div>
        </section>
        <section className="salary-breakdown" aria-label="給与の内訳">
          <div className="info-row">
            <div className="info-lable">給与タイプ</div>
            <div className="info-value">{SalaryInfo?.salary_type_label}</div>
          </div>
          <div className="info-row">
            <div className="info-lable">基本給</div>
            <div className="info-value">{SalaryInfo?.base_salary}</div>
          </div>
          <div className="info-row">
            <div className="info-lable">各種手当</div>
            <div className="info-value">{SalaryInfo?.allowance}</div>
          </div>
          <div className="info-row">
            <div className="info-lable">深夜手当</div>
            <div className="info-value">{SalaryInfo?.night_pay}</div>
          </div>
          <div className="info-row">
            <div className="info-lable">休日手当</div>
            <div className="info-value">{SalaryInfo?.holiday_pay}</div>
          </div>
          <div className="info-row">
            <div className="info-lable">時間外手当</div>
            <div className="info-value">{SalaryInfo?.overtime_pay}</div>
          </div>
          <div className="salary-total-row">
            <div className="info-lable">総支給額</div>
            <div className="info-value">{SalaryInfo?.total_salary}</div>
          </div>
        </section>
      </div>
    </div>
  );
}
