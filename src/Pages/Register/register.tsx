import { useState } from "react";
import { Link } from "react-router";
import "./register.css";
import { useRegister } from "../../userHooks/useRegister";

export function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register, loading, errorMessage } = useRegister();

  const hasValidLength = password.length >= 8 && password.length <= 20;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpace = /\s/.test(password);

  return (
    <form
      className="register-page"
      onSubmit={(e) => {
        e.preventDefault();
        void register(username, email, password, confirmPassword);
      }}
    >
      <div className="register-container">
        <div className="register-box">
          <div className="content-box">
            <div>
              <h3 className="title">勤怠管理システム</h3>
            </div>
            <div className="content">
              <p>社員登録</p>
            </div>

            <div className="name-css">
              <div className="name">名前</div>
              <span className="required-tag-name">*必須 </span>
            </div>
            <input
              className="input-content-name"
              id="name"
              type="text"
              placeholder="名前を入力してください"
              onFocus={(e) => (e.target.placeholder = "")}
              onBlur={(e) => (e.target.placeholder = "名前を入力してください")}
              name="name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <div>
              <div className="mail-css">
                <div className="mail">メール</div>
                <span className="required-tag-email">*必須 </span>
              </div>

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
                autoComplete="on"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="password-css">
              <div className="password">パスワード</div>
              <span className="required-tag-password">*必須</span>
            </div>
            <div className="password-container">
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
              <div className="check-password">
                {password && !hasValidLength && (
                  <p style={{ color: "red" }}>
                    *8文字以上20文字以内で入力してください。
                  </p>
                )}
                {password && !hasLetter && (
                  <p style={{ color: "red" }}>
                    *英字を1文字以上含めてください。
                  </p>
                )}
                {password && !hasNumber && (
                  <p style={{ color: "red" }}>
                    *数字を1文字以上含めてください。
                  </p>
                )}
                {password && hasSpace && (
                  <p style={{ color: "red" }}>スペースは使用できません。</p>
                )}
              </div>

              <div>
                <label className="checkbox-password">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(event) =>
                      setShowPassword(event.target.checked)
                    }
                  />
                  パスワードを表示する
                </label>
              </div>
              <div className="confirm-password-css">
                <div className="confirm-password">パスワード確認</div>
                <span className="required-tag-confirm-password">*必須</span>
              </div>
              <input
                className="input-content-confirm-password"
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="パスワード確認"
                onFocus={(e) => (e.target.placeholder = "")}
                onBlur={(e) => (e.target.placeholder = "パスワード確認")}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <div className=" checkbox-confirm-password">
                <label>
                  <input
                    type="checkbox"
                    checked={showConfirmPassword}
                    onChange={(event) =>
                      setShowConfirmPassword(event.target.checked)
                    }
                  />
                  パスワードを表示する
                </label>
              </div>
            </div>

            {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}

            <div>
              <button
                className="button-register"
                type="submit"
                disabled={loading}
              >
                {loading ? "登録処理... " : "会員登録"}
              </button>
            </div>

            <div className="login-">
              <span className="plain-text">アカウントをお持ちですか？</span>
              <Link to="/login">ログイン</Link>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
