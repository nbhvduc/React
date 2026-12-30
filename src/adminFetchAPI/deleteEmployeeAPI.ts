import { API_BASE_URL } from "../config";

export async function DeleteEmployeeAPI(employeeId: number): Promise<void> {
    const token = localStorage.getItem("jwt");

    const res = await fetch(`${API_BASE_URL}/delete_employee/${employeeId}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            }
        }
    );
    if (!res.ok) {
        throw new Error(`Failed to fetch deleteEmployeeAPI details :${res.status}`);
    }
}

