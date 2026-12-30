import { useState, type FormEvent } from "react";
import { useChangePassword } from "../../userHooks/useChangePassword";
import "./ChangePassword.css";

const passwordRules = [
  {
    label: "8文字以上20文字以内",
    isValid: (value: string) => value.length >= 8 && value.length <= 20,
  },
  {
    label: "英字を1文字以上含む",
    isValid: (value: string) => /[a-zA-Z]/.test(value),
  },
  {
    label: "数字を1文字以上含む",
    isValid: (value: string) => /[0-9]/.test(value),
  },
  {
    label: "スペースを含まない",
    isValid: (value: string) => !/\s/.test(value),
  },
];

export function ChangePassword() {
  const { changePassword, isChanging } = useChangePassword();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isNewPasswordValid = passwordRules.every((rule) =>
    rule.isValid(newPassword),
  );
  const passwordsMatch = newPassword === confirmNewPassword;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!isNewPasswordValid) {
      setErrorMessage("新しいパスワードが要件を満たしていません。");
      return;
    }
    if (!passwordsMatch) {
      setErrorMessage("新しいパスワードが一致しません。");
      return;
    }

    try {
      await changePassword({
        oldPassword,
        newPassword,
        confirmNewPassword,
      });
      setOldPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setSuccessMessage("パスワードを変更しました。");
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "パスワードを変更できませんでした。",
      );
    }
  }

  return (
    <section
      className="password-setting-page"
      aria-labelledby="password-setting-title"
    >
      <header className="password-setting-heading">
        <span className="password-setting-eyebrow">SECURITY SETTINGS</span>
        <h1 id="password-setting-title">パスワードの変更</h1>
        <p>新しいパスワードを設定してください。</p>
      </header>

      <form className="password-setting-card" onSubmit={handleSubmit}>
        <div className="password-setting-field">
          <label htmlFor="current-password">現在のパスワード</label>
          <input
            id="current-password"
            autoComplete="current-password"
            required
            type={showOldPassword ? "text" : "password"}
            value={oldPassword}
            onChange={(event) => setOldPassword(event.target.value)}
          />
          <span className="password-visibility-toggle">
            <input
              id="show-current-password"
              type="checkbox"
              checked={showOldPassword}
              onChange={(event) => setShowOldPassword(event.target.checked)}
            />
            <label htmlFor="show-current-password">パスワードを表示する</label>
          </span>
        </div>

        <div className="password-setting-field">
          <label htmlFor="new-password">新しいパスワード</label>
          <input
            id="new-password"
            autoComplete="new-password"
            required
            type={showNewPassword ? "text" : "password"}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
          <span className="password-visibility-toggle">
            <input
              id="show-new-password"
              type="checkbox"
              checked={showNewPassword}
              onChange={(event) => setShowNewPassword(event.target.checked)}
            />
            <label htmlFor="show-new-password">パスワードを表示する</label>
          </span>
          {newPassword && (
            <ul className="password-rules" aria-label="パスワードの要件">
              {passwordRules.map((rule) => (
                <li
                  className={rule.isValid(newPassword) ? "is-valid" : ""}
                  key={rule.label}
                >
                  {rule.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="password-setting-field">
          <label htmlFor="confirm-password">新しいパスワード（確認用）</label>
          <input
            id="confirm-password"
            autoComplete="new-password"
            required
            type={showConfirmPassword ? "text" : "password"}
            value={confirmNewPassword}
            onChange={(event) => setConfirmNewPassword(event.target.value)}
          />
          <span className="password-visibility-toggle">
            <input
              id="show-confirm-password"
              type="checkbox"
              checked={showConfirmPassword}
              onChange={(event) => setShowConfirmPassword(event.target.checked)}
            />
            <label htmlFor="show-confirm-password">
              パスワードを表示する
            </label>
          </span>
        </div>

        {errorMessage && (
          <p className="password-setting-error" role="alert">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p className="password-setting-success" role="status">
            {successMessage}
          </p>
        )}
        <button
          className="password-setting-submit"
          type="submit"
          disabled={isChanging}
        >
          {isChanging ? "変更中..." : "パスワードを変更"}
        </button>
      </form>
    </section>
  );
}
