import { getEmployed } from "../adminFetchAPI/getEmployed";
import { useState, useEffect } from "react";

interface employed {
    total_employee_active: string;
}

export function useTotalEmployed() {
    const [totalEmployed, setGetTotalEmployed] = useState<employed | null>(null);

    useEffect(() => {
        let isActive = true;
        const fetchEmployed = async () => {
            try {
                const data = await getEmployed();
                if (!isActive) return;
                setGetTotalEmployed(data);
            } catch (error: unknown) {
                if (!isActive) return;
                console.log(error);
            }
        };
        void fetchEmployed();
        return () => {
            isActive = false;
        };
    }, []);
    return { totalEmployed };
}
