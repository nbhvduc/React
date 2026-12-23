import { useCallback, useState } from "react";
import { useNavigate } from "react-router";
import { registerAPI } from "../userFetchAPI/authAPI";

export function useRegister() {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const register = useCallback(
    async (
      username: string,
      email: string,
      password: string,
      confirmPassword: string,
    ): Promise<void> => {
      setErrorMessage("");

      if (!email || !password || !username) {
        setErrorMessage("メールとかパスワードとか名前を入力してください");
        return;
      }

      if (password !== confirmPassword) {
        setErrorMessage("パスワードが一致しません");
        return;
      }

      setLoading(true);

      try {
        await registerAPI({ username, email, password, confirmPassword });
        navigate("/verify_email", { state: { email } });
      } catch (error: unknown) {
        console.error(error);
        setErrorMessage(
          error instanceof Error ? error.message : "登録に失敗しました",
        );
      } finally {
        setLoading(false);
      }
    },
    [navigate],
  );

  return { register, loading, errorMessage };
}
