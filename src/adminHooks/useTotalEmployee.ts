import { useState, useEffect } from "react";
import { getTotalEmployee } from "../adminFetchAPI/getTotalEmployee";


interface totalEmployee {
    total_employee: string;
}

export function useTotalEmloyee() {
    const [totalEmployee, setTotalEmpoyee] = useState<totalEmployee | null>(null);

    useEffect(() => {
        let isActive = true;
        const fetchTotalEmployee = async () => {
            try {
                const data = await getTotalEmployee();
                if (!isActive) return;
                setTotalEmpoyee(data);
            } catch (error: unknown) {
                if (!isActive) return;
                console.log(error);
            }
        };
        void fetchTotalEmployee();
        return () => {
            isActive = false;
        };
    }, []);
    return {
        totalEmployee
    };
}