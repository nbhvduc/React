import { API_BASE_URL } from "../config";

export interface AttendanceChartItem {
  month: string;
  total_hour: number;
}

interface AttendanceChartResponse {
  year: number;
  items: AttendanceChartItem[];
}

export async function getAttendanceChartAPI(
  year: number,
): Promise<AttendanceChartResponse> {
  const token = localStorage.getItem("jwt");

  const res = await fetch(
    `${API_BASE_URL}/monthly_hours_item/?year=${year}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  if (!res.ok) {
    throw new Error("Failed to fetch");
  }
  return res.json();
}
