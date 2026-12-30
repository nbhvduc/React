import { useEffect, useState } from "react";
import {
    Eye,
    Pencil,
    Search,
    Trash2,
    Users,
    UserRoundCheck,
    UserRoundX,
    X,
} from "lucide-react";
import { useTotalEmloyee } from "../adminHooks/useTotalEmployee";
import { useTotalEmployed } from "../adminHooks/useGetEmployed";
import { useTotalResigned } from "../adminHooks/useGetResigned";
import { useGetInfoEmployee } from "../adminHooks/useGetInfoEmployee";
import {
    useSearchEmployee,
    type EmployeeSearchResult,
} from "../adminHooks/useSearchEmployee";
import {
    useAdminUpdateRoleEmployee,
    useAdminUpdateSalaryEmployee,
} from "../adminHooks/useAminUpdateEmployee";
import type {
    Role,
    SalaryType,
    UpdateSalaryBody,
} from "../adminFetchAPI/getAdminUpdateEmployeeApi";
import { useDeleteEmployee } from "../adminHooks/useDeleteEmployee";
import { ModalConfirm } from "../Pages/ModalConfirm/ModalConfirm";
import { useUser } from "../context/userProvider";
import styles from "./employeeManagement.module.css";

const fieldAliases = {
    code: ["employee_code", "employee_id", "id", "code"],
    name: ["name", "employee_name", "full_name", "username"],
    department: ["department", "department_name", "department_label"],
    role: ["role_label", "role", "position", "job_title"],
    email: ["email", "email_address"],
    status: ["status", "employment_status", "is_active", "active"],
} as const;

const detailLabels: Record<string, string> = {
    employee_code: "社員番号",
    employee_id: "社員番号",
    id: "ID",
    name: "氏名",
    employee_name: "氏名",
    full_name: "氏名",
    username: "ユーザー名",
    department: "部署",
    department_name: "部署",
    department_label: "部署",
    role: "役職",
    role_label: "役職",
    position: "役職",
    job_title: "役職",
    email: "メールアドレス",
    email_address: "メールアドレス",
    phone: "電話番号",
    phone_number: "電話番号",
    birthday: "生年月日",
    salary_type: "給与形態",
    salary_type_label: "給与形態",
    base_salary: "基本給",
    allowance: "手当",
    overtime_pay: "残業手当",
    night_pay: "深夜手当",
    holiday_pay: "休日手当",
    status: "ステータス",
    employment_status: "ステータス",
    is_active: "在籍状況",
    active: "在籍状況",
};

function getValue(
    employee: EmployeeSearchResult,
    keys: readonly string[],
): unknown {
    for (const key of keys) {
        if (employee[key] !== undefined && employee[key] !== null) {
            return employee[key];
        }
    }
    return undefined;
}

function displayValue(value: unknown): string {
    if (typeof value === "string" || typeof value === "number") {
        return String(value);
    }
    if (typeof value === "boolean") {
        return value ? "在籍中" : "退職・休職";
    }
    if (value === null) {
        return "未登録";
    }
    return "-";
}

function displayDetailValue(key: string, value: unknown): string {
    if (
        ["base_salary", "allowance", "overtime_pay", "night_pay", "holiday_pay"].includes(
            key,
        ) &&
        typeof value === "number"
    ) {
        return `¥${value.toLocaleString("ja-JP")}`;
    }
    return displayValue(value);
}

function getFormValue(employee: EmployeeSearchResult, key: string): string {
    const value = employee[key];
    return typeof value === "string" || typeof value === "number"
        ? String(value)
        : "";
}

function getInitialRole(employee: EmployeeSearchResult): Role {
    const role = getValue(employee, ["role"]);
    const roleLabel = getValue(employee, ["role_label"]);
    return role === "manager" || roleLabel === "マネージャー"
        ? "manager"
        : "employee";
}

function getInitialSalaryType(employee: EmployeeSearchResult): SalaryType {
    const salaryType = getValue(employee, ["salary_type"]);
    const salaryTypeLabel = getValue(employee, ["salary_type_label"]);
    return salaryType === "hourly" || salaryTypeLabel === "時給"
        ? "hourly"
        : "monthly";
}

function getEmployeeId(employee: EmployeeSearchResult): number | null {
    const value = getValue(employee, ["id", "employee_id"]);
    if (typeof value === "number") {
        return Number.isSafeInteger(value) && value > 0 ? value : null;
    }
    if (typeof value !== "string" || !/^\d+$/.test(value.trim())) {
        return null;
    }
    const employeeId = Number(value);
    return Number.isSafeInteger(employeeId) && employeeId > 0 ? employeeId : null;
}

function findEmployeeInfo(
    employee: EmployeeSearchResult,
    employeeInfos: EmployeeSearchResult[],
): EmployeeSearchResult | null {
    const id = getValue(employee, ["id", "employee_id"]);
    if (id !== undefined) {
        const matchById = employeeInfos.find(
            (info) => String(info.id) === String(id),
        );
        if (matchById) {
            return matchById;
        }
    }

    const employeeCode = getValue(employee, ["employee_code"]);
    return employeeInfos.find(
        (info) => employeeCode !== undefined && info.employee_code === employeeCode,
    ) ?? null;
}

function getEmployeeName(employee: EmployeeSearchResult): string {
    return displayValue(getValue(employee, fieldAliases.name));
}

function getEmployeeStatus(employee: EmployeeSearchResult): string {
    const status = getValue(employee, fieldAliases.status);
    if (typeof status === "boolean") {
        return status ? "在籍中" : "退職・休職";
    }
    return displayValue(status);
}

function getDetails(employee: EmployeeSearchResult) {
    return Object.entries(employee).filter(
        ([, value]) =>
            value === null ||
            typeof value === "string" ||
            typeof value === "number" ||
            typeof value === "boolean",
    );
}

type EmployeeDeleteDialogProps = {
    employee: EmployeeSearchResult;
    employeeId: number;
    onCancel: () => void;
    onDeleted: () => void;
};

function EmployeeDeleteDialog({
    employee,
    employeeId,
    onCancel,
    onDeleted,
}: EmployeeDeleteDialogProps) {
    const { fetchDeleteEmployee } = useDeleteEmployee(employeeId);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    async function deleteEmployee() {
        if (isDeleting) {
            return;
        }

        setIsDeleting(true);
        setShowConfirm(false);
        setErrorMessage(null);
        try {
            await fetchDeleteEmployee();
            onDeleted();
        } catch (error: unknown) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "社員の削除に失敗しました",
            );
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <>
            <div className={styles.modalBackdrop}>
                <section
                    className={styles.detailDialog}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="employee-delete-title"
                >
                    <header className={styles.dialogHeader}>
                        <div>
                            <p>EMPLOYEE PROFILE</p>
                            <h2 id="employee-delete-title">
                                {getEmployeeName(employee)}
                            </h2>
                        </div>
                        <button
                            className={styles.closeButton}
                            type="button"
                            aria-label="閉じる"
                            onClick={onCancel}
                            disabled={isDeleting}
                        >
                            <X size={20} />
                        </button>
                    </header>
                    <dl className={styles.detailGrid}>
                        {getDetails(employee).map(([key, value]) => (
                            <div key={key}>
                                <dt>{detailLabels[key] ?? key.replaceAll("_", " ")}</dt>
                                <dd>{displayDetailValue(key, value)}</dd>
                            </div>
                        ))}
                    </dl>
                    {errorMessage && (
                        <p className={styles.detailError} role="alert">
                            削除できませんでした: {errorMessage}
                        </p>
                    )}
                    <div className={styles.deleteActions}>
                        <button
                            className={styles.editCancelButton}
                            type="button"
                            onClick={onCancel}
                            disabled={isDeleting}
                        >
                            キャンセル
                        </button>
                        <button
                            className={styles.deleteConfirmButton}
                            type="button"
                            onClick={() => setShowConfirm(true)}
                            disabled={isDeleting}
                        >
                            削除
                        </button>
                    </div>
                </section>
            </div>
            {showConfirm && (
                <ModalConfirm
                    message={`${getEmployeeName(employee)}を削除しますか？`}
                    title="削除確認"
                    confirmLabel={isDeleting ? "削除中..." : "削除する"}
                    variant="danger"
                    onConfirm={() => void deleteEmployee()}
                    onCancel={() => setShowConfirm(false)}
                />
            )}
        </>
    );
}

type EmployeeEditDialogProps = {
    employee: EmployeeSearchResult;
    employeeId: number;
    onClose: () => void;
    onRefresh: () => void;
};

function EmployeeEditDialog({
    employee,
    employeeId,
    onClose,
    onRefresh,
}: EmployeeEditDialogProps) {
    const { fetchAdminUpdateSalaryEmployee } =
        useAdminUpdateSalaryEmployee(employeeId);
    const { fetchAdminUpdateRoleEmployee } =
        useAdminUpdateRoleEmployee(employeeId);
    const [role, setRole] = useState<Role>(() => getInitialRole(employee));
    const [salaryType, setSalaryType] = useState<SalaryType>(() =>
        getInitialSalaryType(employee),
    );
    const [salaryFields, setSalaryFields] = useState({
        base_salary: getFormValue(employee, "base_salary"),
        allowance: getFormValue(employee, "allowance"),
        overtime_pay: getFormValue(employee, "overtime_pay"),
        night_pay: getFormValue(employee, "night_pay"),
        holiday_pay: getFormValue(employee, "holiday_pay"),
        overtime_rate: getFormValue(employee, "overtime_rate"),
    });
    const [showConfirm, setShowConfirm] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    function updateSalaryField(
        field: keyof typeof salaryFields,
        value: string,
    ) {
        setSalaryFields((currentFields) => ({
            ...currentFields,
            [field]: value,
        }));
    }

    async function saveChanges() {
        if (isSaving) {
            return;
        }

        setIsSaving(true);
        setShowConfirm(false);
        setErrorMessage(null);
        const salary: UpdateSalaryBody = {
            salary_type: salaryType,
            base_salary: Number(salaryFields.base_salary),
            allowance: Number(salaryFields.allowance),
            overtime_pay: Number(salaryFields.overtime_pay),
            night_pay: Number(salaryFields.night_pay),
            holiday_pay: Number(salaryFields.holiday_pay),
            overtime_rate: Number(salaryFields.overtime_rate),
        };

        try {
            const [roleResult, salaryResult] = await Promise.allSettled([
                fetchAdminUpdateRoleEmployee({ role }),
                fetchAdminUpdateSalaryEmployee(salary),
            ]);
            onRefresh();

            const updateErrors: string[] = [];
            if (roleResult.status === "rejected") {
                updateErrors.push(
                    `役職: ${roleResult.reason instanceof Error
                        ? roleResult.reason.message
                        : "更新に失敗しました"
                    }`,
                );
            }
            if (salaryResult.status === "rejected") {
                updateErrors.push(
                    `給与情報: ${salaryResult.reason instanceof Error
                        ? salaryResult.reason.message
                        : "更新に失敗しました"
                    }`,
                );
            }

            if (updateErrors.length > 0) {
                setErrorMessage(updateErrors.join(" / "));
            } else {
                onClose();
            }
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <>
            <div className={styles.modalBackdrop}>
                <section
                    className={`${styles.detailDialog} ${styles.editDialog}`}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="employee-edit-title"
                >
                    <header className={styles.dialogHeader}>
                        <div>
                            <p>EMPLOYEE PROFILE</p>
                            <h2 id="employee-edit-title">
                                {getEmployeeName(employee)}を編集
                            </h2>
                        </div>
                        <button
                            className={styles.closeButton}
                            type="button"
                            aria-label="閉じる"
                            onClick={onClose}
                            disabled={isSaving}
                        >
                            <X size={20} />
                        </button>
                    </header>
                    <form
                        className={styles.editForm}
                        onSubmit={(event) => {
                            event.preventDefault();
                            setErrorMessage(null);
                            setShowConfirm(true);
                        }}
                    >
                        <label className={styles.editField}>
                            <span>役職</span>
                            <select
                                value={role}
                                onChange={(event) =>
                                    setRole(event.target.value as Role)
                                }
                                disabled={isSaving}
                            >
                                <option value="manager">マネージャー</option>
                                <option value="employee">社員</option>
                            </select>
                        </label>
                        <label className={styles.editField}>
                            <span>給与形態</span>
                            <select
                                value={salaryType}
                                onChange={(event) =>
                                    setSalaryType(event.target.value as SalaryType)
                                }
                                disabled={isSaving}
                            >
                                <option value="hourly">時給</option>
                                <option value="monthly">月給</option>
                            </select>
                        </label>
                        {(
                            [
                                ["base_salary", "基本給"],
                                ["allowance", "手当"],
                                ["overtime_pay", "残業手当"],
                                ["night_pay", "深夜手当"],
                                ["holiday_pay", "休日手当"],
                                ["overtime_rate", "残業割増率"],
                            ] as const
                        ).map(([field, label]) => (
                            <label className={styles.editField} key={field}>
                                <span>{label}</span>
                                <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    required
                                    value={salaryFields[field]}
                                    onChange={(event) =>
                                        updateSalaryField(field, event.target.value)
                                    }
                                    disabled={isSaving}
                                />
                            </label>
                        ))}
                        {errorMessage && (
                            <p className={styles.detailError} role="alert">
                                {errorMessage}
                            </p>
                        )}
                        <div className={styles.editActions}>
                            <button
                                className={styles.editCancelButton}
                                type="button"
                                onClick={onClose}
                                disabled={isSaving}
                            >
                                キャンセル
                            </button>
                            <button
                                className={styles.editSaveButton}
                                type="submit"
                                disabled={isSaving}
                            >
                                {isSaving ? "更新中..." : "更新内容を確認"}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
            {showConfirm && (
                <ModalConfirm
                    message="社員情報を変更しますか？"
                    title="変更確認"
                    confirmLabel="変更する"
                    variant="primary"
                    onConfirm={() => void saveChanges()}
                    onCancel={() => setShowConfirm(false)}
                />
            )}
        </>
    );
}

export function EmployeeManagement() {
    const { user } = useUser();
    const canEditEmployees = user?.role === "admin";
    const { totalEmployee } = useTotalEmloyee();
    const { totalEmployed } = useTotalEmployed();
    const { totalResigned } = useTotalResigned();
    const {
        employees: employeeInfos,
        isLoading: isInfoLoading,
        error: infoError,
        refetch: refetchEmployeeInfos,
    } = useGetInfoEmployee();
    const [keyword, setKeyword] = useState("");
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [visibleCount, setVisibleCount] = useState(6);
    const [selectedEmployee, setSelectedEmployee] =
        useState<EmployeeSearchResult | null>(null);
    const [editingEmployee, setEditingEmployee] = useState<{
        employee: EmployeeSearchResult;
        employeeId: number;
    } | null>(null);
    const [deletingEmployee, setDeletingEmployee] = useState<{
        employee: EmployeeSearchResult;
        employeeId: number;
    } | null>(null);
    const {
        employees,
        isLoading,
        error,
        refetch: refetchSearch,
    } = useSearchEmployee(keyword);
    const listEmployees = keyword.trim() ? employees : employeeInfos;
    const listLoading = keyword.trim() ? isLoading : isInfoLoading;
    const listError = keyword.trim() ? error : infoError;
    const visibleEmployees = listEmployees.slice(0, visibleCount);
    const suggestions = (keyword.trim() ? employees : employeeInfos).slice(0, 5);
    const selectedEmployeeInfo = selectedEmployee
        ? employeeInfos.find((employee) => {
            const selectedCode = getValue(selectedEmployee, ["employee_code"]);
            const selectedId = getValue(selectedEmployee, ["id", "employee_id"]);
            return (
                (typeof selectedCode === "string" &&
                    employee.employee_code === selectedCode) ||
                (selectedId !== undefined &&
                    selectedId !== null &&
                    String(employee.id) === String(selectedId))
            );
        }) ?? null
        : null;
    const detailEmployee = selectedEmployeeInfo ?? selectedEmployee;

    useEffect(() => {
        setVisibleCount(6);
    }, [keyword]);

    useEffect(() => {
        if (!selectedEmployee) {
            return;
        }
        function closeOnEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setSelectedEmployee(null);
            }
        }
        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [selectedEmployee]);

    function clearSearch() {
        setKeyword("");
        setShowSuggestions(false);
    }

    function selectSuggestion(employee: EmployeeSearchResult) {
        setKeyword(getEmployeeName(employee));
        setShowSuggestions(false);
    }

    return (
        <main className={styles.page}>
            <header className={styles.pageHeader}>
                <div className={styles.heading}>
                    <span className={styles.headingIcon} aria-hidden="true">
                        <Users size={28} />
                    </span>
                    <div>
                        <h1>社員管理</h1>
                        <p>社員の情報を管理します</p>
                    </div>
                </div>
                <time className={styles.today}>
                    {new Date().toLocaleDateString("ja-JP", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        weekday: "short",
                    })}
                </time>
            </header>

            <section className={styles.metrics} aria-label="社員サマリー">
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.metricIconBlue}`}>
                        <Users size={26} />
                    </span>
                    <div>
                        <p>総社員数</p>
                        <strong>{totalEmployee?.total_employee ?? "—"}<small> 名</small></strong>
                    </div>
                </article>
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.metricIconGreen}`}>
                        <UserRoundCheck size={26} />
                    </span>
                    <div>
                        <p>在籍中</p>
                        <strong>{totalEmployed?.total_employee_active ?? "—"}<small> 名</small></strong>
                    </div>
                </article>
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.metricIconOrange}`}>
                        <UserRoundX size={26} />
                    </span>
                    <div>
                        <p>退職・休職</p>
                        <strong>{totalResigned?.total_employee_not_active ?? "—"}<small> 名</small></strong>
                    </div>
                </article>
            </section>

            <section className={styles.searchCard} aria-label="社員検索">
                <div className={styles.searchBox}>
                    <Search size={20} aria-hidden="true" />
                    <input
                        type="search"
                        value={keyword}
                        onChange={(event) => {
                            setKeyword(event.target.value);
                            setShowSuggestions(true);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                        onBlur={() => window.setTimeout(() => setShowSuggestions(false), 100)}
                        placeholder="社員番号、氏名"
                        aria-label="社員番号、氏名"
                        aria-autocomplete="list"
                        aria-expanded={
                            showSuggestions &&
                            (keyword.trim().length > 0 ? !isLoading : !isInfoLoading) &&
                            suggestions.length > 0
                        }
                    />
                    {showSuggestions &&
                        (keyword.trim().length > 0 ? !isLoading : !isInfoLoading) &&
                        suggestions.length > 0 && (
                            <ul className={styles.suggestions} role="listbox" aria-label="検索候補">
                                {suggestions.map((employee, index) => {
                                    const employeeCode = displayValue(
                                        getValue(employee, fieldAliases.code),
                                    );
                                    const employeeEmail = displayValue(
                                        getValue(employee, fieldAliases.email),
                                    );
                                    const department = displayValue(
                                        getValue(employee, fieldAliases.department),
                                    );
                                    const role = displayValue(
                                        getValue(employee, fieldAliases.role),
                                    );
                                    const status = getEmployeeStatus(employee);
                                    return (
                                        <li key={`${employeeCode}-${index}`} role="option" aria-selected="false">
                                            <button
                                                type="button"
                                                onMouseDown={(event) => event.preventDefault()}
                                                onClick={() => selectSuggestion(employee)}
                                            >
                                                <strong>{getEmployeeName(employee)}</strong>
                                                <span>{employeeCode} · {department} · {role}</span>
                                                <span>{employeeEmail}</span>
                                                <span>{status}</span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                </div>
                <button
                    className={styles.clearButton}
                    type="button"
                    onClick={clearSearch}
                    disabled={!keyword}
                >
                    <X size={16} />
                    すべてクリア
                </button>
            </section>

            <section className={styles.employeeCard} aria-label="社員一覧">
                <header className={styles.listHeader}>
                    <div className={styles.listTitle}>
                        <Users size={21} aria-hidden="true" />
                        <h2>社員一覧</h2>
                        <span>（全 {listEmployees.length} 件）</span>
                    </div>
                    <button className={styles.addButton} type="button" disabled title="API連携予定">
                        <span aria-hidden="true">＋</span>
                        新規社員登録
                    </button>
                </header>
                <div className={styles.tableWrap}>
                    <table className={styles.employeeTable}>
                        <thead>
                            <tr>
                                <th>社員番号</th>
                                <th>氏名</th>
                                <th>部署</th>
                                <th>役職</th>
                                <th>メールアドレス</th>
                                <th>ステータス</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            {listLoading ? (
                                <tr>
                                    <td className={styles.emptyState} colSpan={7}>検索中...</td>
                                </tr>
                            ) : listError ? (
                                <tr>
                                    <td className={styles.errorState} colSpan={7}>{listError}</td>
                                </tr>
                            ) : visibleEmployees.length > 0 ? (
                                visibleEmployees.map((employee, index) => {
                                    const employeeCode = displayValue(
                                        getValue(employee, fieldAliases.code),
                                    );
                                    const status = getEmployeeStatus(employee);
                                    const identity = employeeCode === "-" ? getEmployeeName(employee) : employeeCode;
                                    return (
                                        <tr key={`${identity}-${index}`}>
                                            <td>{employeeCode}</td>
                                            <td className={styles.nameCell}>{getEmployeeName(employee)}</td>
                                            <td>{displayValue(getValue(employee, fieldAliases.department))}</td>
                                            <td>{displayValue(getValue(employee, fieldAliases.role))}</td>
                                            <td>{displayValue(getValue(employee, fieldAliases.email))}</td>
                                            <td>
                                                <span className={`${styles.status} ${status === "在籍中" ? styles.activeStatus : styles.inactiveStatus
                                                    }`}>
                                                    <span aria-hidden="true" />
                                                    {status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className={styles.actions}>
                                                    <button
                                                        className={styles.detailButton}
                                                        type="button"
                                                        aria-label={`${getEmployeeName(employee)}の詳細`}
                                                        onClick={() => setSelectedEmployee(employee)}
                                                    >
                                                        <Eye size={15} />
                                                        詳細
                                                    </button>
                                                    {canEditEmployees && (
                                                        <button
                                                            className={styles.iconButton}
                                                            type="button"
                                                            aria-label={`${getEmployeeName(employee)}を編集`}
                                                            title={
                                                                getEmployeeId(employee) === null
                                                                    ? "社員IDが確認できないため編集できません"
                                                                    : "社員情報を編集"
                                                            }
                                                            disabled={getEmployeeId(employee) === null}
                                                            onClick={() => {
                                                                const employeeId = getEmployeeId(employee);
                                                                if (employeeId === null) {
                                                                    return;
                                                                }
                                                                setEditingEmployee({
                                                                    employee:
                                                                        findEmployeeInfo(employee, employeeInfos) ??
                                                                        employee,
                                                                    employeeId,
                                                                });
                                                            }}
                                                        >
                                                            <Pencil size={15} />
                                                        </button>
                                                    )}
                                                    {canEditEmployees && (
                                                        <button
                                                            className={`${styles.iconButton} ${styles.deleteButton}`}
                                                            type="button"
                                                            aria-label={`${getEmployeeName(employee)}を削除`}
                                                            title={
                                                                getEmployeeId(employee) === null
                                                                    ? "社員IDが確認できないため削除できません"
                                                                    : "社員情報を削除"
                                                            }
                                                            disabled={getEmployeeId(employee) === null}
                                                            onClick={() => {
                                                                const employeeId = getEmployeeId(employee);
                                                                if (employeeId === null) {
                                                                    return;
                                                                }
                                                                setDeletingEmployee({
                                                                    employee:
                                                                        findEmployeeInfo(employee, employeeInfos) ??
                                                                        employee,
                                                                    employeeId,
                                                                });
                                                            }}
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td className={styles.emptyState} colSpan={7}>
                                        {keyword.trim() ? "該当する社員がいません" : "社員データがありません"}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <footer className={styles.listFooter}>
                    <span>
                        {listEmployees.length > 0
                            ? `${visibleEmployees.length} / ${listEmployees.length} 件を表示`
                            : "表示する社員がいません"}
                    </span>
                    {visibleCount < listEmployees.length && (
                        <button
                            className={styles.loadMoreButton}
                            type="button"
                            onClick={() => setVisibleCount((count) => count + 5)}
                        >
                            さらに5名を表示
                        </button>
                    )}
                </footer>
            </section>

            {selectedEmployee && (
                <div
                    className={styles.modalBackdrop}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedEmployee(null);
                        }
                    }}
                >
                    <section
                        className={styles.detailDialog}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="employee-detail-title"
                    >
                        <header className={styles.dialogHeader}>
                            <div>
                                <p>EMPLOYEE PROFILE</p>
                                <h2 id="employee-detail-title">{getEmployeeName(selectedEmployee)}</h2>
                            </div>
                            <button
                                className={styles.closeButton}
                                type="button"
                                aria-label="閉じる"
                                onClick={() => setSelectedEmployee(null)}
                            >
                                <X size={20} />
                            </button>
                        </header>
                        {isInfoLoading && (
                            <p className={styles.detailMessage}>社員情報を読み込み中...</p>
                        )}
                        {infoError && (
                            <p className={styles.detailError} role="alert">
                                詳細情報を取得できませんでした: {infoError}
                            </p>
                        )}
                        {!isInfoLoading && !infoError && !selectedEmployeeInfo && (
                            <p className={styles.detailMessage}>
                                詳細APIに該当する社員がいないため、検索結果を表示しています。
                            </p>
                        )}
                        {detailEmployee && (
                            <dl className={styles.detailGrid}>
                                {getDetails(detailEmployee).map(([key, value]) => (
                                    <div key={key}>
                                        <dt>{detailLabels[key] ?? key.replaceAll("_", " ")}</dt>
                                        <dd>{displayDetailValue(key, value)}</dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                    </section>
                </div>
            )}
            {editingEmployee && (
                <EmployeeEditDialog
                    employee={editingEmployee.employee}
                    employeeId={editingEmployee.employeeId}
                    onClose={() => setEditingEmployee(null)}
                    onRefresh={() => {
                        refetchEmployeeInfos();
                        refetchSearch();
                    }}
                />
            )}
            {deletingEmployee && (
                <EmployeeDeleteDialog
                    employee={deletingEmployee.employee}
                    employeeId={deletingEmployee.employeeId}
                    onCancel={() => setDeletingEmployee(null)}
                    onDeleted={() => {
                        refetchEmployeeInfos();
                        refetchSearch();
                        setDeletingEmployee(null);
                    }}
                />
            )}
        </main>
    );
}
