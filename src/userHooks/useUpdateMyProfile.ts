import { useState } from "react";
import {
  updateMyProfileAPI,
  type MyProfileUpdate,
} from "../userFetchAPI/changeMyProfileAPI";

export function useUpdateMyProfile() {
  const [isUpdating, setIsUpdating] = useState(false);

  async function updateMyProfile(profile: MyProfileUpdate) {
    setIsUpdating(true);
    try {
      await updateMyProfileAPI(profile);
    } finally {
      setIsUpdating(false);
    }
  }

  return { updateMyProfile, isUpdating };
}
