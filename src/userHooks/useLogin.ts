import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useUser } from "../context/userProvider";
import type { User } from "../context/userContext";
import { getLoggedInUserAPI, loginAPI } from "../userFetchAPI/authAPI";

export function useLogin() {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const redirectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const navigate = useNavigate();
  const { setUser } = useUser();

  useEffect(
    () => () => {
      if (redirectTimeoutRef.current !== null) {
        clearTimeout(redirectTimeoutRef.current);
      }
    },
    [],
  );

  const login = useCallback(
    async (email: string, password: string): Promise<void> => {
      setErrorMessage("");

      if (!email || !password) {
        setErrorMessage("メールとパスワードを入力してください");
        return;
      }

      setLoading(true);

      try {
        const loginResponse = await loginAPI({ email, password });
        localStorage.setItem("jwt", loginResponse.access_token);

        const fallbackUser: User = {
          id: loginResponse.id ?? 0,
          email: loginResponse.email ?? email,
          role: loginResponse.role === "admin" ? "admin" : "user",
          name: loginResponse.name ?? loginResponse.username ?? email,
          employee_code: loginResponse.employee_code ?? "",
          is_active: loginResponse.is_active ?? true,
        };
        const userDetails = await getLoggedInUserAPI(
          loginResponse.access_token,
        );

        setUser({ ...fallbackUser, ...userDetails });
        redirectTimeoutRef.current = setTimeout(() => {
          redirectTimeoutRef.current = null;
          navigate("/");
        }, 500);
      } catch (error: unknown) {
        console.error(error);
        setErrorMessage(
          error instanceof Error ? error.message : "ログインに失敗しました",
        );
      } finally {
        setLoading(false);
      }
    },
    [navigate, setUser],
  );

  return { login, loading, errorMessage };
}
