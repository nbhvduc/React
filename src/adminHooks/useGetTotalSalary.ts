import { useCallback, useEffect, useState } from "react";
import { getTotalSalary } from "../adminFetchAPI/getTotalSalary";
import type { salaryItems } from "../adminFetchAPI/getTotalSalary";

export function useTotalSalary(month: number, year: number) {
    const [totalSalary, setTotalSalary] = useState<salaryItems[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const refetch = useCallback(() => {
        setRefreshKey((key) => key + 1);
    }, []);

    useEffect(() => {
        let isActive = true;
        setTotalSalary([]);
        setIsLoading(true);
        setError(null);
        const fetchTotalSalary = async () => {
            try {
                const data = await getTotalSalary(month, year);
                if (!isActive) return;
                setTotalSalary(data);
            } catch (error: unknown) {
                if (!isActive) return;
                setError(
                    error instanceof Error
                        ? error.message
                        : "給与集計を取得できませんでした",
                );
            } finally {
                if (isActive) {
                    setIsLoading(false);
                }
            }
        };
        void fetchTotalSalary();
        return () => {
            isActive = false;
        };
    }, [year, month, refreshKey]);
    return {
        totalSalary,
        isLoading,
        error,
        refetch,
    };
}









