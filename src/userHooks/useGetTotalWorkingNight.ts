import { useEffect, useState } from "react";
import { getTotalWorkingNightAPI } from "../userFetchAPI/totalWorkingNightAPI";

interface WorkingNight {
  total_work_night: number;
}

export function useTotalWorkingNight(year: number, month: number) {
  const [workingNight, setWorkingNight] = useState<WorkingNight | null>(null);

  useEffect(() => {
    let isActive = true;
    const fetchTotalWorkingNight = async () => {
      try {
        const data = await getTotalWorkingNightAPI(year, month);
        if (!isActive) return;
        setWorkingNight(data);
      } catch (error: unknown) {
        if (!isActive) return;
        console.log(error);
      }
    };
    void fetchTotalWorkingNight();
    return () => {
      isActive = false;
    };
  }, [year, month]);

  return {
    workingNight,
  };
}
