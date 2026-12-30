import { API_BASE_URL } from "../config";

export type MyProfileUpdate = {
  name: string;
  birthday: string;
  phone: string;
};

export async function updateMyProfileAPI({
  name,
  birthday,
  phone,
}: MyProfileUpdate) {
  const token = localStorage.getItem("jwt");

  const response = await fetch(
    `${API_BASE_URL}/employee_self_update/employee_my_profile`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        birthday,
        phone,
      }),
    },
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(JSON.stringify(data.detail ?? "Failed to update profile"));
  }
  return data;
}
