import { API_BASE_URL } from "../../config";

export async function BacsicInfoAPI() {
  const token = localStorage.getItem("jwt");

  const response = await fetch(`${API_BASE_URL}/users/get_employee`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error("Failed to fetch employee information");
  }
  return data;
}
