import { useState, useEffect } from "react"
import { getTotalWorkingTodayAPI } from "../adminFetchAPI/getTotalWorkingToday"

interface TotalWorkingToday {
    total_working_today: number;
    total_not_working_today: number;
}

export function useGetTotalWorkingToday() {
    const [totalWorkingToday, setTotalWorkingToday] = useState<TotalWorkingToday | null>(null);
    useEffect(() => {
        let isActive = true;
        const fetchTotalWorkingToday = async () => {
            try {
                const data = await getTotalWorkingTodayAPI();
                if (!isActive) return;
                setTotalWorkingToday(data);
            } catch (error: unknown) {
                if (!isActive) return;
                console.log(error);
            }
        };
        void fetchTotalWorkingToday();
        return () => {
            isActive = false;
        };
    }, []);
    return { totalWorkingToday };
}