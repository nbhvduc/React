import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router";
import {
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    Search,
    Wallet,
    Users,
    CircleCheck,
    Clock3,
} from "lucide-react";
import { useTotalSalary } from "../adminHooks/useGetTotalSalary";
import {
    useGetInfoEmployee,
    type EmployeeInfo,
} from "../adminHooks/useGetInfoEmployee";
import { useAdminUpdateSalaryEmployee } from "../adminHooks/useAminUpdateEmployee";
import { ModalConfirm } from "../Pages/ModalConfirm/ModalConfirm";
import type {
    SalaryType,
    UpdateSalaryBody,
} from "../adminFetchAPI/getAdminUpdateEmployeeApi";
import { useUser } from "../context/userProvider";
import styles from "./salaryManagement.module.css";

const pageSize = 5;

const salaryFieldLabels = {
    base_salary: "基本給 / 時給",
    allowance: "手当",
    overtime_pay: "残業手当",
    night_pay: "深夜手当",
    holiday_pay: "休日手当",
    overtime_rate: "残業割増率",
} as const;

type SalaryFormValues = Record<keyof typeof salaryFieldLabels, string> & {
    salary_type: SalaryType;
};

function monthValue(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function parseCount(value: string | number | undefined): number | null {
    if (value === undefined || (typeof value === "string" && value.trim() === "")) {
        return null;
    }
    const count = Number(value);
    return Number.isFinite(count) ? count : null;
}

function formatCurrency(value: string | number | undefined): string {
    const amount = parseCount(value);
    return amount === null ? "—" : `¥${amount.toLocaleString("ja-JP")}`;
}

function formatCount(value: string | number | undefined): string {
    const count = parseCount(value);
    return count === null ? "—" : count.toLocaleString("ja-JP");
}

function getEmployeeId(employee: EmployeeInfo): number | null {
    if (typeof employee.id === "number") {
        return Number.isSafeInteger(employee.id) && employee.id > 0
            ? employee.id
            : null;
    }
    if (!/^\d+$/.test(employee.id.trim())) {
        return null;
    }
    const id = Number(employee.id);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function getSalaryType(employee: EmployeeInfo): SalaryType {
    return employee.salary_type === "hourly" ||
        employee.salary_type_label === "時給"
        ? "hourly"
        : "monthly";
}

function getFormValues(employee: EmployeeInfo): SalaryFormValues {
    const getValue = (key: keyof typeof salaryFieldLabels) => {
        const value = employee[key];
        return typeof value === "string" || typeof value === "number"
            ? String(value)
            : "";
    };

    return {
        salary_type: getSalaryType(employee),
        base_salary: getValue("base_salary"),
        allowance: getValue("allowance"),
        overtime_pay: getValue("overtime_pay"),
        night_pay: getValue("night_pay"),
        holiday_pay: getValue("holiday_pay"),
        overtime_rate: getValue("overtime_rate"),
    };
}

type SalarySettingsEditorProps = {
    employee: EmployeeInfo;
    onCancel: () => void;
    onSaved: () => void;
};

function SalarySettingsEditor({
    employee,
    onCancel,
    onSaved,
}: SalarySettingsEditorProps) {
    const employeeId = getEmployeeId(employee);
    const { fetchAdminUpdateSalaryEmployee } =
        useAdminUpdateSalaryEmployee(employeeId ?? 0);
    const [values, setValues] = useState<SalaryFormValues>(() =>
        getFormValues(employee),
    );
    const [isSaving, setIsSaving] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        setValues(getFormValues(employee));
        setErrorMessage(null);
    }, [employee]);

    function updateField(field: keyof SalaryFormValues, value: string) {
        setValues((current) => ({
            ...current,
            [field]: value,
        }));
    }

    async function saveSettings() {
        if (employeeId === null || isSaving) {
            return;
        }
        setIsSaving(true);
        setErrorMessage(null);
        const body: UpdateSalaryBody = {
            salary_type: values.salary_type,
            base_salary: Number(values.base_salary),
            allowance: Number(values.allowance),
            overtime_pay: Number(values.overtime_pay),
            night_pay: Number(values.night_pay),
            holiday_pay: Number(values.holiday_pay),
            overtime_rate: Number(values.overtime_rate),
        };
        try {
            await fetchAdminUpdateSalaryEmployee(body);
            onSaved();
        } catch (error: unknown) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "給与設定を保存できませんでした",
            );
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <section className={styles.settingsCard} aria-labelledby="salary-settings-title">
            <header className={styles.settingsHeader}>
                <div>
                    <h2 id="salary-settings-title">
                        給与設定：{employee.employee_code ?? "—"}{" "}
                        {employee.name ?? "—"}
                    </h2>
                    <p>設定を保存すると、この社員の給与設定に反映されます。</p>
                </div>
                <button
                    className={styles.closeSettings}
                    type="button"
                    onClick={onCancel}
                    aria-label="設定を閉じる"
                    disabled={isSaving}
                >
                    ×
                </button>
            </header>
            <form
                className={styles.settingsForm}
                onSubmit={(event) => {
                    event.preventDefault();
                    setIsConfirmOpen(true);
                }}
            >
                <label>
                    給与形態
                    <select
                        value={values.salary_type}
                        onChange={(event) =>
                            updateField(
                                "salary_type",
                                event.target.value as SalaryType,
                            )
                        }
                        disabled={isSaving}
                    >
                        <option value="monthly">月給</option>
                        <option value="hourly">時給</option>
                    </select>
                </label>
                {Object.entries(salaryFieldLabels).map(([field, label]) => (
                    <label key={field}>
                        {label}{field === "overtime_rate" ? "" : "（円）"}
                        <input
                            type="number"
                            min="0"
                            step="any"
                            required
                            value={values[field as keyof typeof salaryFieldLabels]}
                            onChange={(event) =>
                                updateField(
                                    field as keyof SalaryFormValues,
                                    event.target.value,
                                )
                            }
                            disabled={isSaving}
                        />
                    </label>
                ))}
                {errorMessage && (
                    <p className={styles.formError} role="alert">
                        {errorMessage}
                    </p>
                )}
                <div className={styles.formActions}>
                    <button
                        className={styles.cancelButton}
                        type="button"
                        onClick={onCancel}
                        disabled={isSaving}
                    >
                        キャンセル
                    </button>
                    <button
                        className={styles.saveButton}
                        type="submit"
                        disabled={isSaving || employeeId === null}
                    >
                        {isSaving ? "保存中..." : "確認して保存"}
                    </button>
                </div>
                {employeeId === null && (
                    <p className={styles.formError} role="alert">
                        有効な社員IDがないため、給与設定を保存できません。
                    </p>
                )}
            </form>
            {isConfirmOpen && (
                <ModalConfirm
                    title="給与設定の確認"
                    message={`${employee.name ?? "この社員"}の給与設定を保存しますか？`}
                    confirmLabel="保存する"
                    variant="primary"
                    onConfirm={() => {
                        setIsConfirmOpen(false);
                        void saveSettings();
                    }}
                    onCancel={() => setIsConfirmOpen(false)}
                />
            )}
        </section>
    );
}

export function SalaryManagement() {
    const { user } = useUser();
    if (user?.role !== "admin" && user?.role !== "manager") {
        return <Navigate to="/" replace />;
    }

    return <SalaryManagementContent />;
}

function SalaryManagementContent() {
    const today = new Date();
    const { user } = useUser();
    const canEdit = user?.role === "admin";
    const [selectedMonth, setSelectedMonth] = useState(monthValue(today));
    const [searchInput, setSearchInput] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeInfo | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [monthYear, monthNumber] = selectedMonth.split("-").map(Number);
    const {
        totalSalary,
        isLoading: isSummaryLoading,
        error: summaryError,
        refetch: refetchSummary,
    } = useTotalSalary(monthNumber, monthYear);
    const {
        employees,
        isLoading: isEmployeesLoading,
        error: employeesError,
        refetch: refetchEmployees,
    } = useGetInfoEmployee();
    const summary = totalSalary[0];
    const draftCount = parseCount(summary?.draft_count);
    const unconfirmedCount = parseCount(summary?.unconfirmed_count);
    const pendingCount =
        draftCount === null || unconfirmedCount === null
            ? null
            : draftCount + unconfirmedCount;
    const filteredEmployees = useMemo(() => {
        const search = searchInput.trim().toLocaleLowerCase();
        if (!search) {
            return employees;
        }
        return employees.filter((employee) =>
            `${employee.employee_code ?? ""} ${employee.name ?? ""}`
                .toLocaleLowerCase()
                .includes(search),
        );
    }, [employees, searchInput]);
    const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
    const visibleEmployees = filteredEmployees.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
    );
    const monthLabel = new Date(monthYear, monthNumber - 1, 1).toLocaleDateString(
        "ja-JP",
        { year: "numeric", month: "long" },
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchInput, selectedMonth]);

    function handleSaved() {
        setSelectedEmployee(null);
        setNotice("給与設定を保存しました。");
        refetchEmployees();
        refetchSummary();
    }

    return (
        <main className={styles.page}>
            <header className={styles.pageHeader}>
                <div>
                    <h1>給与管理</h1>
                    <p>月次給与の集計と社員ごとの給与設定を確認します</p>
                </div>
                <div className={styles.headerMeta}>
                    <span>{monthLabel}</span>
                    <span aria-hidden="true">|</span>
                    <span>{user?.role === "manager" ? "マネージャー" : "管理者"}</span>
                </div>
            </header>

            <section className={styles.metrics} aria-label="給与集計">
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.iconBlue}`}>
                        <Users size={22} aria-hidden="true" />
                    </span>
                    <div>
                        <p>対象社員数</p>
                        <strong>{formatCount(summary?.employee_count)}<small> 名</small></strong>
                    </div>
                </article>
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.iconIndigo}`}>
                        <Wallet size={22} aria-hidden="true" />
                    </span>
                    <div>
                        <p>支給総額（API集計）</p>
                        <strong className={styles.totalSalaryValue}>
                            {formatCurrency(summary?.total_salary)}
                        </strong>
                    </div>
                </article>
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.iconGreen}`}>
                        <CircleCheck size={22} aria-hidden="true" />
                    </span>
                    <div>
                        <p>確定済</p>
                        <strong>{formatCount(summary?.confirmed_count)}<small> 名</small></strong>
                    </div>
                </article>
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.iconOrange}`}>
                        <Clock3 size={22} aria-hidden="true" />
                    </span>
                    <div>
                        <p>下書き・未確定</p>
                        <strong>
                            {pendingCount === null
                                ? "—"
                                : pendingCount.toLocaleString("ja-JP")}
                            <small> 名</small>
                        </strong>
                        <span className={styles.metricNote}>
                            下書き {formatCount(summary?.draft_count)} ・未確定{" "}
                            {formatCount(summary?.unconfirmed_count)}
                        </span>
                    </div>
                </article>
            </section>

            <section className={styles.filterCard} aria-label="給与検索">
                <label className={styles.monthField}>
                    <span className={styles.visuallyHidden}>対象月</span>
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(event) => {
                            if (event.target.value) {
                                setSelectedMonth(event.target.value);
                            }
                        }}
                    />
                </label>
                <label className={styles.searchField}>
                    <Search size={17} aria-hidden="true" />
                    <input
                        type="search"
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder="社員番号、氏名で検索..."
                        aria-label="社員番号、氏名で検索"
                    />
                </label>
                <button
                    className={styles.secondaryButton}
                    type="button"
                    onClick={() => {
                        refetchSummary();
                        refetchEmployees();
                        setNotice(null);
                    }}
                    disabled={isSummaryLoading || isEmployeesLoading}
                >
                    <RefreshCw size={15} aria-hidden="true" />
                    更新
                </button>
            </section>

            {notice && (
                <p className={styles.successBanner} role="status">
                    {notice}
                </p>
            )}
            {summaryError && (
                <p className={styles.errorBanner} role="alert">
                    給与集計を取得できませんでした: {summaryError}
                </p>
            )}
            {employeesError && (
                <p className={styles.errorBanner} role="alert">
                    社員の給与設定を取得できませんでした: {employeesError}
                </p>
            )}

            <section className={styles.salaryCard} aria-label="社員給与設定一覧">
                <header className={styles.tableHeader}>
                    <div>
                        <h2>{monthLabel} 給与集計・社員設定一覧</h2>
                        <span>（{filteredEmployees.length} 名）</span>
                    </div>
                    <span className={styles.readOnlyBadge}>
                        {canEdit ? "管理者編集可能" : "閲覧のみ"}
                    </span>
                </header>
                <div className={styles.tableWrap}>
                    <table className={styles.salaryTable}>
                        <thead>
                            <tr>
                                <th>社員番号</th>
                                <th>氏名</th>
                                <th>給与形態</th>
                                <th>基本給 / 時給</th>
                                <th>手当</th>
                                <th>残業手当</th>
                                <th>深夜手当</th>
                                <th>休日手当</th>
                                <th>残業割増率</th>
                                {canEdit && <th>操作</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {isEmployeesLoading ? (
                                <tr>
                                    <td className={styles.emptyState} colSpan={canEdit ? 10 : 9}>
                                        読み込み中...
                                    </td>
                                </tr>
                            ) : employeesError ? (
                                <tr>
                                    <td className={styles.emptyState} colSpan={canEdit ? 10 : 9}>
                                        社員情報を表示できません
                                    </td>
                                </tr>
                            ) : visibleEmployees.length > 0 ? (
                                visibleEmployees.map((employee, index) => (
                                    <tr key={`${employee.id}-${index}`}>
                                        <td>{employee.employee_code ?? "—"}</td>
                                        <td className={styles.nameCell}>{employee.name ?? "—"}</td>
                                        <td>{employee.salary_type_label ?? (getSalaryType(employee) === "hourly" ? "時給" : "月給")}</td>
                                        <td>{formatCurrency(employee.base_salary ?? undefined)}</td>
                                        <td>{formatCurrency(employee.allowance ?? undefined)}</td>
                                        <td>{formatCurrency(employee.overtime_pay ?? undefined)}</td>
                                        <td>{formatCurrency(employee.night_pay ?? undefined)}</td>
                                        <td>{formatCurrency(employee.holiday_pay ?? undefined)}</td>
                                        <td>
                                            {formatCount(
                                                typeof employee.overtime_rate === "string" ||
                                                    typeof employee.overtime_rate === "number"
                                                    ? employee.overtime_rate
                                                    : undefined,
                                            )}
                                        </td>
                                        {canEdit && (
                                            <td>
                                                <button
                                                    className={styles.editButton}
                                                    type="button"
                                                    disabled={getEmployeeId(employee) === null}
                                                    onClick={() => {
                                                        setSelectedEmployee(employee);
                                                        setNotice(null);
                                                    }}
                                                >
                                                    設定
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td className={styles.emptyState} colSpan={canEdit ? 10 : 9}>
                                        {employees.length === 0
                                            ? "社員給与設定がありません"
                                            : "条件に一致する社員がいません"}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <footer className={styles.tableFooter}>
                    <span>
                        {filteredEmployees.length > 0
                            ? `${(currentPage - 1) * pageSize + 1}〜${Math.min(
                                currentPage * pageSize,
                                filteredEmployees.length,
                            )} 名を表示`
                            : "表示する社員がいません"}
                    </span>
                    <div className={styles.pagination} aria-label="ページ移動">
                        <button
                            type="button"
                            aria-label="前のページ"
                            disabled={currentPage <= 1}
                            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <span>{currentPage} / {totalPages}</span>
                        <button
                            type="button"
                            aria-label="次のページ"
                            disabled={currentPage >= totalPages}
                            onClick={() =>
                                setCurrentPage((page) => Math.min(totalPages, page + 1))
                            }
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </footer>
                <p className={styles.tableNote}>
                    月ごとの勤務時間・個人別支給額は取得APIに含まれないため、この一覧は社員ごとの給与設定値を表示しています。
                </p>
            </section>

            {canEdit && selectedEmployee && (
                <SalarySettingsEditor
                    employee={selectedEmployee}
                    onCancel={() => setSelectedEmployee(null)}
                    onSaved={handleSaved}
                />
            )}
        </main>
    );
}
