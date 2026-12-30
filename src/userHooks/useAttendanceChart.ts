import { useEffect, useState } from "react";
import { getAttendanceChartAPI } from "../userFetchAPI/attendanceChartAPI";
import type { AttendanceChartItem } from "../userFetchAPI/attendanceChartAPI";

export function useAttendanceChartFetch(year: number) {
  const [dataChart, setDataChart] = useState<AttendanceChartItem[]>([]);

  useEffect(() => {
    let isActive = true;

    const fetchDataChart = async () => {
      try {
        const data = await getAttendanceChartAPI(year);
        if (!isActive) return;
        setDataChart(data.items);
      } catch (error: unknown) {
        if (!isActive) return;
        console.log("Error fetching attendance chart:", error);
      }
    };

    void fetchDataChart();
    return () => {
      isActive = false;
    };
  }, [year]);

  return { dataChart };
}
