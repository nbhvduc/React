import { useState, useEffect } from "react";
import { getTotalOverTimeAPI } from "../adminFetchAPI/getTotalOverTime";

interface TotalOverTime {
    total_overtime_minutes: number;
}

export function useGetTotalOverTime() {
    const [totalOverTime, setTotalOverTime] = useState<TotalOverTime | null>(null);
    useEffect(() => {
        let isActive = true;
        const fetchTotalOverTime = async () => {
            try {
                const data = await getTotalOverTimeAPI();
                if (!isActive) return;
                setTotalOverTime(data);
            } catch (error: unknown) {
                if (!isActive) return;
                console.error("Error fetching total overtime:", error);
            }
        };
        void fetchTotalOverTime();
        return () => {
            isActive = false;
        };
    }, []);
    return { totalOverTime };

}