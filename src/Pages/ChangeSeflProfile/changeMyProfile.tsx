import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { useEmployeeInfo } from "../../userHooks/useEmployeeInfo";
import { useUpdateMyProfile } from "../../userHooks/useUpdateMyProfile";
import { ModalConfirm } from "../ModalConfirm/ModalConfirm";
import "./changeMyProfile.css";

type UpdateMyProfileProps = {
  successPath?: string;
};

export function UpdateMyProfile({
  successPath = "/BacsicInfo",
}: UpdateMyProfileProps) {
  const { employee } = useEmployeeInfo();
  const { updateMyProfile, isUpdating } = useUpdateMyProfile();
  const [name, setName] = useState("");
  const [birthday, setBirthday] = useState("");
  const [phone, setPhone] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setName(employee?.name ?? "");
    setBirthday(employee?.birthday ?? "");
    setPhone(employee?.phone ?? "");
  }, [employee?.name, employee?.birthday, employee?.phone]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setShowConfirm(true);
  }

  async function handleConfirmUpdate() {
    if (isUpdating) return;

    try {
      await updateMyProfile({ name, birthday, phone });
      setShowConfirm(false);
      navigate(successPath);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "プロフィールを更新できませんでした",
      );
      setShowConfirm(false);
    }
  }

  return (
    <section className="my-profile-page" aria-labelledby="profile-title">
      <header className="my-profile-heading">
        <span className="my-profile-eyebrow">MY ACCOUNT</span>
        <h1 id="profile-title">個人情報の変更</h1>
        <p>登録されている個人情報を更新できます。</p>
      </header>

      <form className="my-profile-container" onSubmit={handleSubmit}>
        <label className="profile-field" htmlFor="profile-name">
          新しい名前
          <input
            id="profile-name"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="profile-field" htmlFor="profile-birthday">
          新しい生年月日
          <input
            id="profile-birthday"
            type="date"
            required
            value={birthday}
            onChange={(event) => setBirthday(event.target.value)}
          />
        </label>
        <label className="profile-field" htmlFor="profile-phone">
          新しい電話番号
          <input
            id="profile-phone"
            type="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </label>
        {errorMessage && (
          <p className="profile-error" role="alert">
            {errorMessage}
          </p>
        )}
        <button className="profile-button" type="submit">
          変更内容を確認
        </button>
      </form>

      {showConfirm && (
        <ModalConfirm
          message="入力した内容に変更しますか？"
          title="変更確認"
          confirmLabel={isUpdating ? "更新中..." : "変更する"}
          variant="primary"
          onConfirm={() => void handleConfirmUpdate()}
          onCancel={() => {
            if (!isUpdating) setShowConfirm(false);
          }}
        />
      )}
    </section>
  );
}
