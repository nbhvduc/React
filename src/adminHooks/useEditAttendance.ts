import { useCallback } from "react";
import { editAttendance } from "../adminFetchAPI/editAttendance";
import type { editAttendanceBody } from "../adminFetchAPI/editAttendance";

export function useEditAttendance(employeeId: number) {
    const fetchEditAttendance = useCallback(
        (body: editAttendanceBody) => editAttendance(employeeId, body),
        [employeeId],
    );

    return {
        fetchEditAttendance,
    };
}



