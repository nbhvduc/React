import { getCheckInOutDayAPI } from "../userFetchAPI/checkInOutDayAPI";
import { useCallback, useEffect, useState } from "react";

interface WorkTime {
  work_date: string;
  check_in: number | null;
  check_out: number | null;
  worked_minutes: number | null;
}

export function useGetCheckInOutDay() {
  const [data, setData] = useState<WorkTime | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const WorkTimeMonth = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let isActive = true;
    const fetchWorkTime = async () => {
      try {
        const result = await getCheckInOutDayAPI();
        if (!isActive) return;
        setData(result);
      } catch (error: unknown) {
        if (!isActive) return;
        console.log(error);
      }
    };
    void fetchWorkTime();
    return () => {
      isActive = false;
    };
  }, [refreshKey]);

  return {
    data,
    WorkTimeMonth,
  };
}
