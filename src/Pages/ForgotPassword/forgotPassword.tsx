import { useState } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router";
import "./forgotPassword.css";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const code = "";
  const [ErrorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function hanldeForgotPasswordEmail() {
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/forgot/forgot_password`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            code: code,
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.detail);
        return;
      }
      navigate("/inputOTP", { state: { email } });
    } catch (error) {
      console.error(error);
      if (error instanceof Error) {
        setErrorMessage(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="forgot-password-page"
      onSubmit={(e) => {
        e.preventDefault();
        hanldeForgotPasswordEmail();
      }}
    >
      <div className="forgot-password-card">
        <div className="forgot-password-field">
          <h3 className="title-email">メールを入力してください</h3>
          <label htmlFor="email"></label>
          <input
            className="input-email-forgot-password"
            id="email"
            type="text"
            placeholder="メールを入力してください"
            onFocus={(e) => (e.target.placeholder = "")}
            onBlur={(e) => (e.target.placeholder = "メールを入力してください")}
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          ></input>
        </div>

        {ErrorMessage && <p style={{ color: "red" }}>{ErrorMessage}</p>}

        <div>
          <button
            className="button-forgot-password"
            type="submit"
            disabled={loading}
          >
            {" "}
            {loading ? "確認中..." : "確認"}
          </button>
        </div>
      </div>
    </form>
  );
}
