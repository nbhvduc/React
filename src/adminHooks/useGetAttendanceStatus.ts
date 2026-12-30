import { useCallback, useState, useEffect } from "react";
import { getAttendanceStatusAPI } from "../adminFetchAPI/getAttendanceStatus";

export interface AttendanceStatus {
    employee_id: number,
    employee_name: string | null,
    work_date: string | null,
    check_in: string | null,
    check_out: string | null,
    status: string | null
}
export function useGetAttendanceStatus() {
    const [attendanceStatus, setAttendanceStatus] = useState<AttendanceStatus[]>([])
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const refetch = useCallback(() => {
        setRefreshKey((key) => key + 1);
    }, []);

    useEffect(() => {
        let isActive = true;
        setIsLoading(true);
        setError(null);
        const fetchAttendanceStatus = async () => {
            try {
                const data = await getAttendanceStatusAPI();
                if (!isActive) return;
                if (!Array.isArray(data)) {
                    throw new Error("勤怠データの形式が正しくありません");
                }
                setAttendanceStatus(data);
            } catch (error: unknown) {
                if (!isActive) return;
                setError(
                    error instanceof Error
                        ? error.message
                        : "勤怠データを取得できませんでした",
                );
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        };
        void fetchAttendanceStatus();
        return () => {
            isActive = false;
        };
    }, [refreshKey]);
    return { attendanceStatus, isLoading, error, refetch }
}