import { useState, useEffect, useRef, useCallback } from "react";
import { getTotalOverTimeAPI } from "../adminFetchAPI/getTotalOverTime";

interface TotalOverTime {
    total_overtime_minutes: number;
}

export function useGetTotalOverTime() {
    const [totalOverTime, setTotalOverTime] = useState<TotalOverTime | null>(null);
    const requestIDRef = useRef(0);
    const fetchTotalOverTime = useCallback(async () => {
        const requestId = ++requestIDRef.current;
        try {
            const data = await getTotalOverTimeAPI();
            if (requestId === requestIDRef.current) {
                setTotalOverTime(data);
            }
        } catch (error) {
            if (requestId === requestIDRef.current) {
                console.error("Error fetching total overtime:", error);
            }
        }
    }, []);
    useEffect(() => {
        void fetchTotalOverTime();
        return () => { requestIDRef.current += 1; };
    }, [fetchTotalOverTime]);
    return { totalOverTime };

}