import { useState, useCallback, useRef, useEffect } from "react";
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
    const [attendanceStatus, setAttendanceStatus] = useState<AttendanceStatus[]>([])
    const requestIdref = useRef(0);

    const fetchAttendanceStatus = useCallback(async () => {
        const requestId = ++requestIdref.current;
        try {
            const data = await getAttendanceStatusAPI();
            if (requestId === requestIdref.current) {
                setAttendanceStatus(data)
            }
        } catch (error) {
            if (requestId === requestIdref.current) {
                console.log(error)

            }
        };
    }, []);
    useEffect(() => {
        void fetchAttendanceStatus();
        return () => { requestIdref.current += 1 };
    }, [fetchAttendanceStatus])
    return { attendanceStatus }
}