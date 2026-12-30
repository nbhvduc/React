import { useState } from "react";
import {
  changePasswordAPI,
  type ChangePasswordInput,
} from "../userFetchAPI/changePasswordAPI";

export function useChangePassword() {
  const [isChanging, setIsChanging] = useState(false);

  async function changePassword(input: ChangePasswordInput) {
    setIsChanging(true);
    try {
      await changePasswordAPI(input);
    } finally {
      setIsChanging(false);
    }
  }

  return { changePassword, isChanging };
}
