
import { API_BASE_URL } from "../config";


export interface salaryItems {
    total_salary?: string | number;
    confirmed_count?: string | number;
    draft_count?: string | number;
    unconfirmed_count?: string | number;
    employee_count?: string | number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseSalaryItem(value: unknown): salaryItems {
    if (!isRecord(value)) {
        throw new Error("給与集計の応答を読み取れませんでした");
    }

    const fields = [
        "total_salary",
        "confirmed_count",
        "draft_count",
        "unconfirmed_count",
        "employee_count",
    ] as const;
    if (!fields.some((field) => field in value)) {
        throw new Error("給与集計の応答に集計項目がありません");
    }

    const parseValue = (field: (typeof fields)[number]) => {
        const fieldValue = value[field];
        return typeof fieldValue === "string" || typeof fieldValue === "number"
            ? fieldValue
            : undefined;
    };

    return {
        total_salary: parseValue("total_salary"),
        confirmed_count: parseValue("confirmed_count"),
        draft_count: parseValue("draft_count"),
        unconfirmed_count: parseValue("unconfirmed_count"),
        employee_count: parseValue("employee_count"),
    };
}

function parseSalaryItems(value: unknown): salaryItems[] {
    const response = isRecord(value) && "data" in value ? value.data : value;
    if (Array.isArray(response)) {
        return response.map(parseSalaryItem);
    }
    if (!isRecord(response)) {
        throw new Error("給与集計の応答を読み取れませんでした");
    }

    const items = response.items;
    if (Array.isArray(items)) {
        return items.map(parseSalaryItem);
    }
    if (isRecord(items)) {
        return [parseSalaryItem(items)];
    }

    return [parseSalaryItem(response)];
}

export async function getTotalSalary(month: number, year: number): Promise<salaryItems[]> {
    const token = localStorage.getItem("jwt");

    const res = await fetch(`${API_BASE_URL}/get_salary/total_salary?month=${month}&year=${year}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    if (!res.ok) {
        throw new Error("Failed to Fetch");

    }
    const data: unknown = await res.json();
    return parseSalaryItems(data);
}