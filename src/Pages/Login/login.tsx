import { useState } from "react";
import { Link } from "react-router";
import "./login.css";
import { useLogin } from "../../userHooks/useLogin";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading, errorMessage } = useLogin();

  return (
    <form
      className="login-page"
      onSubmit={(e) => {
        e.preventDefault();
        void login(email, password);
      }}
    >
      <div className="login-container">
        <div className="login-box">
          <div className="content-box">
            <div>
              <h2 className="title">勤怠管理システム</h2>
            </div>
            <div>
              <p className="content">ログイン</p>
            </div>
            <div>
              <div className="mail">メール</div>
              <input
                className="input-content-mail"
                id="email"
                type="text"
                placeholder="メールを入力してください"
                onFocus={(e) => (e.target.placeholder = "")}
                onBlur={(e) =>
                  (e.target.placeholder = "メールを入力してください")
                }
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <div className="password">パスワード</div>
              <input
                className="input-content-password"
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="パスワードを入力してください"
                onFocus={(e) => (e.target.placeholder = "")}
                onBlur={(e) =>
                  (e.target.placeholder = "パスワードを入力してください")
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="check-box-password-login">
                <label>
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(event) => setShowPassword(event.target.checked)}
                  />
                  パスワードを表示する
                </label>
              </div>
            </div>

            {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}

            <button className="button-login" type="submit" disabled={loading}>
              {loading ? "ログイン..." : "ログイン"}
            </button>

            <div className="link-forgot-password">
              <Link to={"/forgotPassword"}>パスワードを忘れた方</Link>
            </div>

            <div className="link-register">
              <Link to={"/register"}>社員登録</Link>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
