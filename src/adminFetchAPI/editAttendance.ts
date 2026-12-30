import { API_BASE_URL } from "../config";

export interface editAttendanceBody {
    check_in: string,
    check_out: string;
}

export async function editAttendance(
    employeeid: number,
    body: editAttendanceBody
) {
    const token = localStorage.getItem("jwt");
    const res = await fetch(`${API_BASE_URL}/attendance_status_row/update_attendance/${employeeid}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error("Failed to fetch");

    }
    return data;

}