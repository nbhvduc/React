import { API_BASE_URL } from "../config";

export async function getCheckInOutDayAPI() {
  const token = localStorage.getItem("jwt");

  const res = await fetch(`${API_BASE_URL}/get_attendance_time/`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error("Failed to fetch employee information");
  }
  return data;
}
