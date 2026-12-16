import { useState, useCallback, useRef } from "react";
import { getAttendanceStatusAPI } from "../adminFetchAPI/getAttendanceStatus";

interface AttendanceStatus {
    employee_id: number,
    employee_name: string | null,
    work_date: string | null,
    check_in: string | null,
    check_out: string | null,
    status: string | null
}
export function useGetAttendanceStatus() {
    const [attendanceStatus, setAttendanceStatus] = useState<AttendanceStatus | null>(null)
}