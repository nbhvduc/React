import { API_BASE_URL } from "../config";

export type SalaryType = "hourly" | "monthly";

export interface UpdateSalaryBody {
    salary_type: SalaryType;
    base_salary: string | number;
    allowance: string | number;
    overtime_pay: string | number;
    night_pay: string | number;
    holiday_pay: string | number;
    overtime_rate: number;
}

export async function UpdateSalary(
    employeeId: number,
    body: UpdateSalaryBody,
) {
    const token = localStorage.getItem("jwt");

    const res = await fetch(`${API_BASE_URL}/update_employee_info/${employeeId}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(body),
        }
    );
    if (!res.ok) {
        throw new Error(`Failed to fetch updateSalary details : ${res.status}`);

    }

    return res.json();
}

export type Role = "manager" | "employee";


export interface updateRoleBody {
    role: Role;
}

export async function UpdateRole(
    employeeId: number,
    body: updateRoleBody

) {
    const token = localStorage.getItem("jwt");
    const res = await fetch(`${API_BASE_URL}/employees_role_update/employees/${employeeId}`,
        {
            method: "PATCH",
            headers: {
                "Content-type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(body)
        }
    );
    if (!res.ok) {
        throw new Error(`failed to fetch updateRole details :${res.status}`);

    }
    return res.json();

}