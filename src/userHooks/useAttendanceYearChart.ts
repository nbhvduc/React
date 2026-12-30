import { useEffect, useState } from "react";
import { getAttendanceChartAPI } from "../userFetchAPI/attendanceChartAPI";
import type { AttendanceChartItem } from "../userFetchAPI/attendanceChartAPI";

export function useAttendanceYearChart(year: number) {
  const [dataChart, setDataChart] = useState<AttendanceChartItem[]>([]);

  useEffect(() => {
    let isActive = true;
    const fetchYearChart = async () => {
      try {
        const result = await getAttendanceChartAPI(year);
        if (!isActive) return;
        setDataChart(result.items);
      } catch (error: unknown) {
        if (!isActive) return;
        console.log(error);
      }
    };
    void fetchYearChart();
    return () => {
      isActive = false;
    };
  }, [year]);

  return { dataChart };
}
