import { API_BASE_URL } from "../config";

export async function getTotalEmployee() {
    const token = localStorage.getItem("jwt");

    const res = await fetch(`${API_BASE_URL}/users/get_all_employee/`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    if (!res.ok) {
        throw new Error("Failed to Fetch");

    }
    return res.json();
}