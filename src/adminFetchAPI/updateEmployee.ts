import { API_BASE_URL } from "../config";

export async function UpdateEmployee() {
    const token = localStorage.getItem("jwt");
    const res = await fetch(`${API_BASE_URL}/employees_role_update/employees/
/`, {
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