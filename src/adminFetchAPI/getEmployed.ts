import { API_BASE_URL } from "../config";

export async function getEmployed() {
    const token = localStorage.getItem("jwt");
    const res = await fetch(`${API_BASE_URL}/users/get_all_employee_active/`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            }
        }


    );
    const data = await res.json();
    if (!res.ok) {
        throw new Error("Failed to Fetch");

    }
    return data;

}