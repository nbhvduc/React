import { API_BASE_URL } from "../config";

export async function getAttendanceStatusAPI() {
    const token = localStorage.getItem("jwt");
    const res = await fetch(`${API_BASE_URL}/attendance_status_row/`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error("Failed to fetch");

    }
    return data;

}