import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Pencil,
    RefreshCw,
    Search,
    Users,
    UserCheck,
    UserX,
    X,
} from "lucide-react";
import { useGetAttendanceStatus, type AttendanceStatus } from "../adminHooks/useGetAttendanceStatus";
import { useGetInfoEmployee } from "../adminHooks/useGetInfoEmployee";
import { useGetTotalOverTime } from "../adminHooks/useGetTotalOverTime";
import { useTotalEmloyee } from "../adminHooks/useTotalEmployee";
import { useTotalEmployed } from "../adminHooks/useGetEmployed";
import { useEditAttendance } from "../adminHooks/useEditAttendance";
import type { editAttendanceBody } from "../adminFetchAPI/editAttendance";
import { formatMinutesJa } from "../utils/formatTime";
import { useUser } from "../context/userProvider";
import { ModalConfirm } from "../Pages/ModalConfirm/ModalConfirm";
import styles from "./AttendanceManagement.module.css";

const pageSize = 5;

function getLocalDateValue(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
        date.getDate(),
    ).padStart(2, "0")}`;
}

function getAttendanceDate(row: AttendanceStatus): string | null {
    return row.work_date?.slice(0, 10) ?? null;
}

function getAttendanceStatusLabel(row: AttendanceStatus): string {
    if (row.status?.trim()) {
        return row.status.trim();
    }
    if (row.check_out) {
        return "退勤済";
    }
    if (row.check_in) {
        return "出勤中";
    }
    return "未出勤";
}

function getAttendanceStatusClass(row: AttendanceStatus): string {
    const status = getAttendanceStatusLabel(row);
    if (status.includes("未出勤") || status.includes("欠勤") || status.includes("休暇")) {
        return styles.statusAbsent;
    }
    if (row.check_out || status.includes("退勤")) {
        return styles.statusComplete;
    }
    if (row.check_in || status.includes("出勤")) {
        return styles.statusWorking;
    }
    return styles.statusUnknown;
}

function formatTime(value: string | null): string {
    if (!value) {
        return "—";
    }
    const time = value.match(/\d{1,2}:\d{2}/)?.[0];
    return time ?? value;
}

function parseCount(value: string | number | undefined): number | null {
    if (value === undefined || (typeof value === "string" && value.trim() === "")) {
        return null;
    }
    const count = Number(value);
    return Number.isFinite(count) ? count : null;
}

type AttendanceEditDialogProps = {
    attendance: AttendanceStatus;
    employeeCode: string;
    employeeName: string;
    onClose: () => void;
    onUpdated: () => void;
};

function AttendanceEditDialog({
    attendance,
    employeeCode,
    employeeName,
    onClose,
    onUpdated,
}: AttendanceEditDialogProps) {
    const [body, setBody] = useState<editAttendanceBody>({
        check_in: attendance.check_in ?? "",
        check_out: attendance.check_out ?? "",
    });
    const [showConfirm, setShowConfirm] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const { fetchEditAttendance } = useEditAttendance(attendance.employee_id);

    async function saveAttendance() {
        if (isSaving) {
            return;
        }
        setIsSaving(true);
        setShowConfirm(false);
        setErrorMessage(null);
        try {
            await fetchEditAttendance(body);
            onUpdated();
        } catch (error: unknown) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "勤怠情報を更新できませんでした",
            );
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <>
            <div className={styles.modalBackdrop}>
                <section
                    className={styles.editDialog}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="attendance-edit-title"
                >
                    <header className={styles.dialogHeader}>
                        <div>
                            <p>ATTENDANCE RECORD</p>
                            <h2 id="attendance-edit-title">勤怠情報の編集</h2>
                        </div>
                        <button
                            className={styles.closeButton}
                            type="button"
                            aria-label="閉じる"
                            onClick={onClose}
                            disabled={isSaving}
                        >
                            <X size={19} />
                        </button>
                    </header>
                    <dl className={styles.employeeSummary}>
                        <div>
                            <dt>社員番号</dt>
                            <dd>{employeeCode}</dd>
                        </div>
                        <div>
                            <dt>氏名</dt>
                            <dd>{employeeName}</dd>
                        </div>
                        <div>
                            <dt>勤務日</dt>
                            <dd>{getAttendanceDate(attendance) ?? "—"}</dd>
                        </div>
                    </dl>
                    <form
                        className={styles.editForm}
                        onSubmit={(event) => {
                            event.preventDefault();
                            setErrorMessage(null);
                            setShowConfirm(true);
                        }}
                    >
                        <label>
                            出勤時刻
                            <input
                                type="time"
                                value={body.check_in}
                                onChange={(event) =>
                                    setBody((current) => ({
                                        ...current,
                                        check_in: event.target.value,
                                    }))
                                }
                                disabled={isSaving}
                            />
                        </label>
                        <label>
                            退勤時刻
                            <input
                                type="time"
                                value={body.check_out}
                                onChange={(event) =>
                                    setBody((current) => ({
                                        ...current,
                                        check_out: event.target.value,
                                    }))
                                }
                                disabled={isSaving}
                            />
                        </label>
                        {errorMessage && (
                            <p className={styles.errorMessage} role="alert">
                                {errorMessage}
                            </p>
                        )}
                        <div className={styles.dialogActions}>
                            <button
                                className={styles.cancelButton}
                                type="button"
                                onClick={onClose}
                                disabled={isSaving}
                            >
                                キャンセル
                            </button>
                            <button
                                className={styles.saveButton}
                                type="submit"
                                disabled={isSaving}
                            >
                                {isSaving ? "更新中..." : "更新"}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
            {showConfirm && (
                <ModalConfirm
                    message={`${employeeName}さんの勤怠情報を変更しますか？`}
                    title="変更確認"
                    confirmLabel="変更する"
                    variant="primary"
                    onConfirm={() => void saveAttendance()}
                    onCancel={() => setShowConfirm(false)}
                />
            )}
        </>
    );
}

export function AttendanceManagement() {
    const today = new Date();
    const todayValue = getLocalDateValue(today);
    const { user } = useUser();
    const canEdit = user?.role === "admin";
    const {
        attendanceStatus,
        isLoading: isAttendanceLoading,
        error: attendanceError,
        refetch: refetchAttendance,
    } = useGetAttendanceStatus();
    const {
        employees: employeeInfos,
        isLoading: isEmployeeInfoLoading,
        error: employeeInfoError,
    } = useGetInfoEmployee();
    const { totalEmployee } = useTotalEmloyee();
    const { totalEmployed } = useTotalEmployed();
    const { totalOverTime } = useGetTotalOverTime();
    const [searchInput, setSearchInput] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [selectedDate, setSelectedDate] = useState(todayValue);
    const [statusFilter, setStatusFilter] = useState("すべての状態");
    const [currentPage, setCurrentPage] = useState(1);
    const [editingAttendance, setEditingAttendance] =
        useState<AttendanceStatus | null>(null);

    const employeeById = useMemo(
        () => new Map(employeeInfos.map((employee) => [String(employee.id), employee])),
        [employeeInfos],
    );
    const rowsForDate = attendanceStatus.filter((row) => {
        const rowDate = getAttendanceDate(row);
        return rowDate ? rowDate === selectedDate : selectedDate === todayValue;
    });
    const statusOptions = Array.from(
        new Set(rowsForDate.map(getAttendanceStatusLabel)),
    );
    const filteredRows = rowsForDate.filter((row) => {
        const employee = employeeById.get(String(row.employee_id));
        const employeeCode = employee?.employee_code ?? String(row.employee_id);
        const employeeName = row.employee_name ?? employee?.name ?? "";
        const searchText = `${employeeCode} ${employeeName}`.toLocaleLowerCase();
        const matchesSearch = searchText.includes(appliedSearch.toLocaleLowerCase());
        const matchesStatus =
            statusFilter === "すべての状態" ||
            getAttendanceStatusLabel(row) === statusFilter;
        return matchesSearch && matchesStatus;
    });
    const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
    const visibleRows = filteredRows.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
    );
    const presentEmployeeIds = new Set(
        rowsForDate
            .filter((row) => Boolean(row.check_in || row.check_out))
            .map((row) => row.employee_id),
    );
    const workingCount = new Set(
        rowsForDate
            .filter((row) => Boolean(row.check_in) && !row.check_out)
            .map((row) => row.employee_id),
    ).size;
    const checkedOutCount = new Set(
        rowsForDate.filter((row) => Boolean(row.check_out)).map((row) => row.employee_id),
    ).size;
    const activeCount = parseCount(totalEmployed?.total_employee_active);
    const absentCount =
        activeCount === null
            ? null
            : Math.max(activeCount - presentEmployeeIds.size, 0);
    const monthLabel = today.toLocaleDateString("ja-JP", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "short",
    });
    const editingEmployee = editingAttendance
        ? getEmployeeDisplay(editingAttendance.employee_id)
        : null;

    useEffect(() => {
        setCurrentPage(1);
    }, [appliedSearch, selectedDate, statusFilter]);

    function getEmployeeDisplay(employeeId: number) {
        const employee = employeeById.get(String(employeeId));
        return {
            code: employee?.employee_code ?? String(employeeId),
            name:
                attendanceStatus.find((row) => row.employee_id === employeeId)
                    ?.employee_name ??
                employee?.name ??
                "—",
        };
    }

    return (
        <main className={styles.page}>
            <header className={styles.pageHeader}>
                <div>
                    <h1>勤怠管理</h1>
                    <p>社員の出退勤状況を管理します</p>
                </div>
                <div className={styles.headerMeta}>
                    <CalendarDays size={17} aria-hidden="true" />
                    <time dateTime={todayValue}>{monthLabel}</time>
                    <span aria-hidden="true">|</span>
                    <span>{user?.role === "manager" ? "マネージャー" : "管理者"}</span>
                </div>
            </header>

            {employeeInfoError && (
                <p className={styles.inlineWarning} role="alert">
                    社員番号を取得できませんでした。画面上は社員IDを表示します。
                </p>
            )}

            <section className={styles.metrics} aria-label="勤怠サマリー">
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.iconBlue}`}>
                        <Users size={22} aria-hidden="true" />
                    </span>
                    <div>
                        <p>総社員数</p>
                        <strong>{totalEmployee?.total_employee ?? "—"}<small> 名</small></strong>
                    </div>
                </article>
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.iconGreen}`}>
                        <UserCheck size={22} aria-hidden="true" />
                    </span>
                    <div>
                        <p>本日の出勤</p>
                        <strong>{presentEmployeeIds.size}<small> 名</small></strong>
                        <span className={styles.metricNote}>
                            勤務中 {workingCount} ・退勤済 {checkedOutCount}
                        </span>
                    </div>
                </article>
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.iconOrange}`}>
                        <UserX size={22} aria-hidden="true" />
                    </span>
                    <div>
                        <p>未出勤</p>
                        <strong>{absentCount ?? "—"}<small> 名</small></strong>
                    </div>
                </article>
                <article className={styles.metricCard}>
                    <span className={`${styles.metricIcon} ${styles.iconIndigo}`}>
                        <Clock3 size={22} aria-hidden="true" />
                    </span>
                    <div>
                        <p>合計残業時間</p>
                        <strong className={styles.overtimeValue}>
                            {totalOverTime
                                ? formatMinutesJa(totalOverTime.total_overtime_minutes)
                                : "—"}
                        </strong>
                        <span className={styles.metricNote}>全社員・API集計</span>
                    </div>
                </article>
            </section>

            <section className={styles.filterCard} aria-label="勤怠検索">
                <label className={styles.searchField}>
                    <Search size={18} aria-hidden="true" />
                    <input
                        type="search"
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") {
                                setAppliedSearch(searchInput.trim());
                            }
                        }}
                        placeholder="社員番号、氏名で検索..."
                        aria-label="社員番号、氏名で検索"
                    />
                </label>
                <label className={styles.filterControl}>
                    <span className={styles.visuallyHidden}>勤務日</span>
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(event) => setSelectedDate(event.target.value)}
                    />
                </label>
                <label className={styles.filterControl}>
                    <span className={styles.visuallyHidden}>勤怠状態</span>
                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                    >
                        <option value="すべての状態">すべての状態</option>
                        {statusOptions.map((status) => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </label>
                <button
                    className={styles.primaryButton}
                    type="button"
                    onClick={() => setAppliedSearch(searchInput.trim())}
                >
                    検索
                </button>
                <button
                    className={styles.secondaryButton}
                    type="button"
                    onClick={refetchAttendance}
                    disabled={isAttendanceLoading}
                >
                    <RefreshCw size={15} aria-hidden="true" />
                    更新
                </button>
            </section>

            <section className={styles.attendanceCard} aria-label="勤怠一覧">
                <header className={styles.tableHeader}>
                    <div>
                        <h2>{selectedDate === todayValue ? "本日の勤怠状況" : "勤怠状況"}</h2>
                        <span>（全 {filteredRows.length} 件）</span>
                    </div>
                    <span className={styles.dateChip}>{selectedDate}</span>
                </header>
                {attendanceError && (
                    <p className={styles.errorBanner} role="alert">
                        勤怠データを取得できませんでした: {attendanceError}
                    </p>
                )}
                <div className={styles.tableWrap}>
                    <table className={styles.attendanceTable}>
                        <thead>
                            <tr>
                                <th>社員番号</th>
                                <th>氏名</th>
                                <th>出勤</th>
                                <th>退勤</th>
                                <th>状態</th>
                                {canEdit && <th>操作</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {isAttendanceLoading ? (
                                <tr>
                                    <td className={styles.emptyState} colSpan={canEdit ? 6 : 5}>
                                        読み込み中...
                                    </td>
                                </tr>
                            ) : attendanceError ? (
                                <tr>
                                    <td className={styles.emptyState} colSpan={canEdit ? 6 : 5}>
                                        勤怠データを表示できません
                                    </td>
                                </tr>
                            ) : visibleRows.length > 0 ? (
                                visibleRows.map((row, index) => {
                                    const employee = employeeById.get(String(row.employee_id));
                                    const employeeCode =
                                        employee?.employee_code ?? String(row.employee_id);
                                    const employeeName =
                                        row.employee_name ?? employee?.name ?? "—";
                                    return (
                                        <tr key={`${row.employee_id}-${getAttendanceDate(row) ?? index}`}>
                                            <td>{employeeCode}</td>
                                            <td className={styles.nameCell}>{employeeName}</td>
                                            <td>{formatTime(row.check_in)}</td>
                                            <td>{formatTime(row.check_out)}</td>
                                            <td>
                                                <span className={`${styles.status} ${getAttendanceStatusClass(row)}`}>
                                                    {getAttendanceStatusLabel(row)}
                                                </span>
                                            </td>
                                            {canEdit && (
                                                <td>
                                                    <button
                                                        className={styles.editButton}
                                                        type="button"
                                                        onClick={() => setEditingAttendance(row)}
                                                        aria-label={`${employeeName}の勤怠を編集`}
                                                    >
                                                        <Pencil size={14} aria-hidden="true" />
                                                        編集
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td className={styles.emptyState} colSpan={canEdit ? 6 : 5}>
                                        {rowsForDate.length === 0
                                            ? "この日の勤怠データはありません"
                                            : "条件に一致する勤怠データがありません"}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <footer className={styles.tableFooter}>
                    <span>
                        {filteredRows.length > 0
                            ? `${(currentPage - 1) * pageSize + 1}〜${Math.min(
                                currentPage * pageSize,
                                filteredRows.length,
                            )} 件を表示`
                            : "表示する勤怠データがありません"}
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
                    表示項目は現在取得できる社員番号・氏名・出勤時刻・退勤時刻・状態です。
                </p>
                {isEmployeeInfoLoading && (
                    <p className={styles.inlineLoading}>社員番号情報を読み込み中...</p>
                )}
            </section>

            {editingAttendance && editingEmployee && (
                <AttendanceEditDialog
                    attendance={editingAttendance}
                    employeeCode={editingEmployee.code}
                    employeeName={editingEmployee.name}
                    onClose={() => setEditingAttendance(null)}
                    onUpdated={() => {
                        refetchAttendance();
                        setEditingAttendance(null);
                    }}
                />
            )}
        </main>
    );
}
