import { API_BASE_URL } from "../config";

export async function getTotalWorkingNightAPI(year: number, month: number) {
  const token = localStorage.getItem("jwt");

  const res = await fetch(
    `${API_BASE_URL}/count_work_night/?year=${year}&month=${month}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  const data = res.json();
  if (!res.ok) {
    throw new Error("Failed to fetch");
  }
  return data;
}
