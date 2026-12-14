import { API_BASE_URL } from "../config";

export async function getTotalOverTimeAPI() {
    const token = localStorage.getItem("jwt");
    const res = await fetch(`${API_BASE_URL}/total_overtime/`, {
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