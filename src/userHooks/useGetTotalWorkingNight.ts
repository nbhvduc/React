import { useCallback, useEffect, useRef, useState } from "react";
import { getTotalWorkingNightAPI } from "../userFetchAPI/totalWorkingNightAPI";

interface WorkingNight {
  total_work_night: number;
}

export function useTotalWorkingNight(year: number, month: number) {
  const [workingNight, setWorkingNight] = useState<WorkingNight | null>(null);
  const requestIdRef = useRef(0);

  const fetchTotalWorkingNight = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      const data = await getTotalWorkingNightAPI(year, month);
      if (requestId === requestIdRef.current) {
        setWorkingNight(data);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.log(error);
      }
    }
  }, [year, month]);

  useEffect(() => {
    void fetchTotalWorkingNight();

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchTotalWorkingNight]);

  return {
    workingNight,
  };
}
