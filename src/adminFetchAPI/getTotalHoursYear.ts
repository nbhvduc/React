import { API_BASE_URL } from "../config";

export interface TotalHoursItems {
    month: number,
    total_hours: number
}

interface TotalHoursResponse {
    year: number,
    items: TotalHoursItems[]
}


export async function getTotalHoursYear(year: number): Promise<TotalHoursResponse> {
    const token = localStorage.getItem("jwt")
    const res = await fetch(`${API_BASE_URL}/monthlyTotalHoursItem/?year=${year}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        },
    );
    if (!res.ok) {
        throw new Error("Failed to Fetch");

    }
    return res.json()
}