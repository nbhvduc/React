import { API_BASE_URL } from "../config";
import type { User } from "../context/userContext";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  username: string;
  confirmPassword: string;
}

export interface LoginResponse {
  access_token: string;
  id?: number | null;
  email?: string | null;
  role?: User["role"] | null;
  name?: string | null;
  username?: string | null;
  employee_code?: string | null;
  is_active?: boolean | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): string | null | undefined {
  return typeof value === "string" || value === null ? value : undefined;
}

function optionalRole(value: unknown): User["role"] | null | undefined {
  return value === "admin" || value === "manager" || value === "user"
    ? value
    : value === null
      ? null
      : undefined;
}

function parseLoginResponse(value: unknown): LoginResponse {
  if (!isRecord(value) || typeof value.access_token !== "string") {
    throw new Error("ログイン応答を読み取れませんでした");
  }

  return {
    access_token: value.access_token,
    id: typeof value.id === "number" || value.id === null ? value.id : undefined,
    email: optionalString(value.email),
    role: optionalRole(value.role),
    name: optionalString(value.name),
    username: optionalString(value.username),
    employee_code: optionalString(value.employee_code),
    is_active:
      typeof value.is_active === "boolean" || value.is_active === null
        ? value.is_active
        : undefined,
  };
}

async function getErrorMessage(
  response: Response,
  fallbackMessage: string,
): Promise<string> {
  const body: unknown = await response.json();
  if (!isRecord(body)) {
    return fallbackMessage;
  }

  const detail = body.detail;
  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    const firstMessage = detail.find(
      (item) => isRecord(item) && typeof item.msg === "string",
    );
    if (isRecord(firstMessage) && typeof firstMessage.msg === "string") {
      return firstMessage.msg;
    }
  }

  return fallbackMessage;
}

export async function loginAPI(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, "ログインに失敗しました"));
  }

  const body: unknown = await response.json();
  return parseLoginResponse(body);
}

export async function getLoggedInUserAPI(
  accessToken: string,
): Promise<Partial<User> | null> {
  const response = await fetch(`${API_BASE_URL}/users/get_employee`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    return null;
  }

  const body: unknown = await response.json();
  if (!isRecord(body)) {
    return {};
  }

  return {
    ...(typeof body.id === "number" ? { id: body.id } : {}),
    ...(typeof body.email === "string" ? { email: body.email } : {}),
    ...(body.role === "admin" || body.role === "manager" || body.role === "user"
      ? { role: body.role }
      : {}),
    ...(typeof body.name === "string" ? { name: body.name } : {}),
    ...(typeof body.employee_code === "string"
      ? { employee_code: body.employee_code }
      : {}),
    ...(typeof body.is_active === "boolean"
      ? { is_active: body.is_active }
      : {}),
  };
}

export async function registerAPI(
  credentials: RegisterCredentials,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: credentials.username,
      email: credentials.email,
      password: credentials.password,
      confirm_password: credentials.confirmPassword,
    }),
  });

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, "登録に失敗しました"),
    );
  }
}
