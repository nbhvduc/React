import { API_BASE_URL } from "../config";

export type ChangePasswordInput = {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
};

function getErrorMessage(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null) return null;

  const detail = (payload as Record<string, unknown>).detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const firstDetail = detail[0];
    if (
      typeof firstDetail === "object" &&
      firstDetail !== null &&
      "msg" in firstDetail &&
      typeof firstDetail.msg === "string"
    ) {
      return firstDetail.msg;
    }
  }
  return null;
}

export async function changePasswordAPI({
  oldPassword,
  newPassword,
  confirmNewPassword,
}: ChangePasswordInput): Promise<void> {
  const token = localStorage.getItem("jwt");
  if (!token) {
    throw new Error("ログイン状態を確認できませんでした。");
  }

  const response = await fetch(
    `${API_BASE_URL}/ChangePassword/ChangePassword`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        old_password: oldPassword,
        new_passowrd: newPassword,
        confrim_new_password: confirmNewPassword,
      }),
    },
  );
  const responseBody = await response.text();
  let payload: unknown = null;
  if (responseBody) {
    try {
      payload = JSON.parse(responseBody);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new Error(
      getErrorMessage(payload) ??
        responseBody ??
        `パスワードを変更できませんでした (${response.status})`,
    );
  }
}
