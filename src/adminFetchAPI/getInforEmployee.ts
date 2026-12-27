import { API_BASE_URL } from "../config";

export async function getInForEmployee() {
    const token = localStorage.getItem("jwt");
    const res = await fetch(`${API_BASE_URL}/users/get_all_employees_list/`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            }

        }
    );
    if (!res.ok) {
        throw new Error(`Failed to fetch employee details: ${res.status}`);

    }
    return res.json();

}